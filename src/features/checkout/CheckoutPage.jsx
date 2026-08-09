import React, { useMemo, useState } from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { readList, removeItem, storageKeys, writeList, writeText } from '../../storage/prototypeStorage';
import { legacySeatToDisplay } from '../../utils/ticketLocation';

const defaultBuyer = {
  fullName: '',
  email: '',
  countryCode: '+966',
  phone: '',
  reviewed: false,
  terms: false,
};

const defaultPayment = {
  name: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
};

export default function CheckoutPage({
  ticket,
  user,
  onNavigateToMarketplace,
  onNavigateToDetail,
  onNavigateToStubs,
  onNavigateToAuth,
  onNavigateToSell,
  onNavigateToDashboard,
  onNavigateToProfile,
  onNavigateToSettings,
  onNavigateToReview,
  onNavigateToSellerProfile,
  onSearchSubmit,
  onLogout,
}) {
  const [buyer, setBuyer] = useState(defaultBuyer);
  const [payment, setPayment] = useState(defaultPayment);
  const [touched, setTouched] = useState({});
  const [submitState, setSubmitState] = useState('idle');
  const [orderReference, setOrderReference] = useState('');
  const [ticketDetailsOpen, setTicketDetailsOpen] = useState(false);
  const [hasSimulatedFailure, setHasSimulatedFailure] = useState(false);

  const order = useMemo(() => normalizeTicket(ticket), [ticket]);
  const allErrors = useMemo(() => validateCheckout(buyer, payment), [buyer, payment]);
  const isFormComplete = order && Object.keys(allErrors).length === 0;
  const disabledReason = getDisabledReason(allErrors);

  const updateBuyer = (key, value) => {
    setBuyer((current) => ({ ...current, [key]: value }));
    if (submitState === 'error') setSubmitState('idle');
  };

  const updatePayment = (key, value) => {
    setPayment((current) => ({ ...current, [key]: value }));
    if (submitState === 'error') setSubmitState('idle');
  };

  const markTouched = (key) => {
    setTouched((current) => ({ ...current, [key]: true }));
  };

  const navigateToAuthFromCheckout = () => {
    if (order?.matchId) writeText(storageKeys.authIntendedPath, `/checkout/${order.matchId}`);
    onNavigateToAuth?.();
  };

  const submitPurchase = () => {
    if (submitState === 'loading') return;
    const nextErrors = validateCheckout(buyer, payment);
    setTouched({
      fullName: true,
      email: true,
      countryCode: true,
      phone: true,
      name: true,
      cardNumber: true,
      expiry: true,
      cvc: true,
      reviewed: true,
      terms: true,
    });
    if (Object.keys(nextErrors).length > 0) return;
    if (!user?.isLoggedIn) {
      navigateToAuthFromCheckout();
      return;
    }
    setSubmitState('loading');
    window.setTimeout(() => {
      if (buyer.email.toLowerCase().includes('fail') && !hasSimulatedFailure) {
        setHasSimulatedFailure(true);
        setSubmitState('error');
        return;
      }
      const reference = `TXH-CONF-${Math.floor(1000 + Math.random() * 9000)}`;
      setOrderReference(reference);
      persistPurchasedTicket(order, reference);
      setSubmitState('success');
      removeItem(storageKeys.checkoutTicket);
    }, 900);

  };

  const changeTicket = () => {
    if (order?.matchId && onNavigateToDetail) {
      onNavigateToDetail({ id: order.matchId });
      return;
    }
    onNavigateToMarketplace();
  };

  if (!order) {
    return (
      <CheckoutShell user={user} onLogout={onLogout} onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToAuth={navigateToAuthFromCheckout} onNavigateToSell={onNavigateToSell} onNavigateToStubs={onNavigateToStubs} onNavigateToDashboard={onNavigateToDashboard} onNavigateToProfile={onNavigateToProfile} onNavigateToSettings={onNavigateToSettings} onNavigateToReview={onNavigateToReview} onSearchSubmit={onSearchSubmit}>
        <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
          <div className="bg-[#101313] p-6 sm:p-8">
            <AlertTriangle className="h-8 w-8 text-[#E87064]" />
            <h1 className="mt-4 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">No ticket selected.</h1>
            <p className="mt-3 text-sm font-semibold leading-6 text-[#A4AAA6]">
              Choose a verified listing from the event details page before starting checkout.
            </p>
            <button onClick={onNavigateToMarketplace} className="mt-6 bg-[#68E6A0] px-5 py-3 text-sm font-black text-[#050606]">
              Return to Events
            </button>
          </div>
        </main>
      </CheckoutShell>
    );
  }

  if (submitState === 'success') {
    return (
      <CheckoutShell user={user} onLogout={onLogout} onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToAuth={onNavigateToAuth} onNavigateToSell={onNavigateToSell} onNavigateToStubs={onNavigateToStubs} onNavigateToDashboard={onNavigateToDashboard} onNavigateToProfile={onNavigateToProfile} onNavigateToSettings={onNavigateToSettings} onNavigateToReview={onNavigateToReview} onSearchSubmit={onSearchSubmit}>
        <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
          <div className="bg-[#101313] p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">Prototype purchase complete</p>
            <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE]">PROTOTYPE PURCHASE COMPLETE</h1>
            <div className="mt-7 grid gap-3 text-sm font-bold">
              <SummaryLine label="Order reference" value={orderReference} />
              <SummaryLine label="Event" value={order.matchTitle} />
              <SummaryLine label="Date and venue" value={`${order.date} · ${order.venue}`} />
              <SummaryLine label="Ticket" value={order.locationDisplay} />
              <SummaryLine label="Final total" value={`SAR ${order.total}`} strong />
              <SummaryLine label="Transfer status" value="Prototype transfer pending review" />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={onNavigateToStubs} className="min-h-12 bg-[#68E6A0] px-5 text-sm font-black text-[#050606]">View My Tickets</button>
              <button onClick={onNavigateToMarketplace} className="min-h-12 border border-[#F4F3EE]/14 px-5 text-sm font-black text-[#F4F3EE]">Return to Events</button>
            </div>
          </div>
        </main>
      </CheckoutShell>
    );
  }

  return (
    <CheckoutShell user={user} onLogout={onLogout} onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToAuth={navigateToAuthFromCheckout} onNavigateToSell={onNavigateToSell} onNavigateToStubs={onNavigateToStubs} onNavigateToDashboard={onNavigateToDashboard} onNavigateToProfile={onNavigateToProfile} onNavigateToSettings={onNavigateToSettings} onNavigateToReview={onNavigateToReview} onSearchSubmit={onSearchSubmit}>
      <main className="mx-auto w-full max-w-[1200px] px-5 pb-28 pt-8 sm:px-8 lg:px-12 lg:pb-16">
        <header className="border-b border-[#F4F3EE]/10 pb-5">
          <button onClick={changeTicket} className="mb-5 inline-flex items-center gap-2 text-sm font-black text-[#68E6A0]">
            <ArrowLeft className="h-4 w-4" />
            Change ticket
          </button>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">Checkout</p>
          <h1 className="mt-3 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE] sm:text-5xl">Complete your order</h1>
          <CheckoutProgress isComplete={false} />
        </header>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-5">
            <Panel title="Ticket selected">
              <CompactTicketSummary
                order={order}
                ticketDetailsOpen={ticketDetailsOpen}
                setTicketDetailsOpen={setTicketDetailsOpen}
                onViewSeller={() => onNavigateToSellerProfile?.({
                  sellerId: order.sellerId,
                  returnTo: `/checkout/${order.matchId}`,
                })}
              />
            </Panel>

            <Panel title="Buyer details">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Full name" value={buyer.fullName} error={touched.fullName ? allErrors.fullName : ''} onBlur={() => markTouched('fullName')} onChange={(value) => updateBuyer('fullName', value)} placeholder="Alex Rivera" />
                <TextField label="Email address" value={buyer.email} error={touched.email ? allErrors.email : ''} onBlur={() => markTouched('email')} onChange={(value) => updateBuyer('email', value)} placeholder="alex@example.com" />
                <TextField label="Country code" value={buyer.countryCode} error={touched.countryCode ? allErrors.countryCode : ''} onBlur={() => markTouched('countryCode')} onChange={(value) => updateBuyer('countryCode', value)} placeholder="+966" />
                <TextField label="Phone number" value={buyer.phone} error={touched.phone ? allErrors.phone : ''} onBlur={() => markTouched('phone')} onChange={(value) => updateBuyer('phone', value)} placeholder="500000000" />
              </div>
            </Panel>

            <Panel title="Payment method">
              <div className="bg-[#050606] p-4">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#F2B766]">Prototype payment — no real charge will be made</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">
                  Use the visual test fields below only. Card information is not stored or sent to a payment processor.
                </p>
              </div>
              <div className="mt-4">
                <PaymentOption selected icon={<CreditCard className="h-5 w-5" />} title="Test payment" />
              </div>
              <PrototypeCardFields payment={payment} errors={allErrors} touched={touched} onBlur={markTouched} onChange={updatePayment} />
            </Panel>

            <Panel title="Confirm details">
              <CheckField label="I have reviewed the event, date and ticket details." checked={buyer.reviewed} error={touched.reviewed ? allErrors.reviewed : ''} onChange={(value) => { updateBuyer('reviewed', value); setTouched((current) => ({ ...current, reviewed: true })); }} />
              <CheckField label="I agree to the applicable marketplace terms." checked={buyer.terms} error={touched.terms ? allErrors.terms : ''} onChange={(value) => { updateBuyer('terms', value); setTouched((current) => ({ ...current, terms: true })); }} />
              {submitState === 'error' && (
                <div className="mt-4 flex gap-3 bg-[#E87064]/10 p-4 text-sm font-bold text-[#F4F3EE]">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-[#E87064]" />
                  Prototype purchase failed. Your details are preserved. Retry when ready.
                </div>
              )}
            </Panel>
          </div>

          <aside className="hidden lg:block">
            <OrderSummary order={order} submitState={submitState} disabled={!isFormComplete} disabledReason={disabledReason} onSubmit={submitPurchase} />
          </aside>
        </section>

        <div className="sticky bottom-0 z-40 -mx-5 mt-6 border-t border-[#F4F3EE]/10 bg-[#101313] px-5 py-3 lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Total</p>
              <p className="font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">SAR {order.total}</p>
              {(!isFormComplete && submitState !== 'loading') && (
                <p className="mt-1 max-w-[170px] text-[11px] font-bold leading-4 text-[#F2B766]">{disabledReason}</p>
              )}
            </div>
            <button
              onClick={submitPurchase}
              disabled={!isFormComplete || submitState === 'loading'}
              className="min-h-12 bg-[#68E6A0] px-5 text-sm font-black text-[#050606] disabled:opacity-60"
            >
              {submitState === 'loading' ? 'Processing...' : 'Complete'}
            </button>
          </div>
        </div>
      </main>
    </CheckoutShell>
  );
}

function CheckoutShell({ children, user, onLogout, onNavigateToMarketplace, onNavigateToAuth, onNavigateToSell, onNavigateToStubs, onNavigateToDashboard, onNavigateToProfile, onNavigateToSettings, onNavigateToReview, onSearchSubmit }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <GlobalHeader
        activeTab="marketplace"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onSearchSubmit={onSearchSubmit}
        onLogout={onLogout}
        user={user}
      />
      {children}
    </div>
  );
}

function CheckoutProgress({ isComplete }) {
  const items = ['Checkout', 'Confirmation'];
  return (
    <ol className="mt-5 flex flex-wrap gap-2 text-xs font-black text-[#A4AAA6]">
      {items.map((item, index) => (
        <li key={item} className="flex items-center gap-2">
          <span className={(isComplete ? index === 1 : index === 0) ? 'text-[#68E6A0]' : 'text-[#A4AAA6]'}>{item}</span>
          {index < items.length - 1 && <span className="text-[#F4F3EE]/25">→</span>}
        </li>
      ))}
    </ol>
  );
}

function Panel({ title, children }) {
  return (
    <section className="bg-[#101313] p-5 sm:p-6">
      <h2 className="font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function CompactTicketSummary({ order, ticketDetailsOpen, setTicketDetailsOpen, onViewSeller }) {
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">{order.category} ticket</p>
          <h3 className="mt-2 font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">{order.matchTitle}</h3>
          <p className="mt-2 text-sm font-bold text-[#A4AAA6]">{order.date} at {order.kickoff} · {order.venue}</p>
          <p className="mt-3 text-sm font-black text-[#F4F3EE]">{order.locationDisplay}</p>
        </div>
        <button onClick={() => setTicketDetailsOpen((current) => !current)} className="min-h-11 border border-[#F4F3EE]/14 px-4 text-sm font-black text-[#F4F3EE] lg:hidden">
          {ticketDetailsOpen ? 'Hide details' : 'Ticket details'}
        </button>
      </div>
      <div className={`${ticketDetailsOpen ? 'grid' : 'hidden'} mt-5 gap-3 text-sm font-bold sm:grid sm:grid-cols-2`}>
        <SummaryLine label="Ticket" value={order.locationDisplay} />
        <SummaryLine label="Quantity" value={order.quantity} />
        <SummaryLine label="View" value={order.viewCategory} />
        <SummaryLine label="Transfer" value={order.transferMethod} />
        <SummaryLine label="Seller" value={order.sellerName || `Prototype seller ${order.sellerInitials}`} />
        <SummaryLine label="Identity" value={order.identityVerified ? 'Demo verified' : 'Review required'} />
      </div>
      {order.sellerId && (
        <button
          type="button"
          onClick={onViewSeller}
          className="mt-4 inline-flex min-h-10 items-center justify-center border border-[#F4F3EE]/14 px-4 text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          View seller profile
        </button>
      )}
    </div>
  );
}

function PaymentOption({ selected, onClick, icon, title }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className={`flex min-h-14 items-center gap-3 px-4 text-left text-sm font-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] ${
        selected ? 'bg-[#68E6A0] text-[#050606]' : 'bg-[#050606] text-[#F4F3EE] ring-1 ring-[#F4F3EE]/10'
      }`}
    >
      {icon}
      {title}
    </button>
  );
}

function PrototypeCardFields({ payment, errors, touched, onBlur, onChange }) {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <TextField label="Name on test card" value={payment.name} error={touched.name ? errors.name : ''} onBlur={() => onBlur('name')} onChange={(value) => onChange('name', value)} placeholder="TEST BUYER" />
      <TextField label="Test card number" value={payment.cardNumber} error={touched.cardNumber ? errors.cardNumber : ''} onBlur={() => onBlur('cardNumber')} onChange={(value) => onChange('cardNumber', value)} placeholder="4242 4242 4242 4242" inputMode="numeric" />
      <TextField label="Expiry" value={payment.expiry} error={touched.expiry ? errors.expiry : ''} onBlur={() => onBlur('expiry')} onChange={(value) => onChange('expiry', value)} placeholder="12 / 30" />
      <TextField label="CVC" value={payment.cvc} error={touched.cvc ? errors.cvc : ''} onBlur={() => onBlur('cvc')} onChange={(value) => onChange('cvc', value)} placeholder="123" inputMode="numeric" />
    </div>
  );
}

function OrderSummary({ order, submitState, disabled, disabledReason, onSubmit }) {
  return (
    <div className="sticky top-6 bg-[#101313] p-5">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Order summary</p>
      <div className="mt-5 space-y-3 text-sm font-bold">
        <SummaryLine label="Ticket price" value={`SAR ${order.ticketPrice}`} />
        <SummaryLine label="Marketplace fee" value={`SAR ${order.fee}`} />
      </div>

      <div className="mt-5 rounded-xl border border-[#68E6A0]/24 bg-[#050606] p-3 text-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="font-black text-[#F4F3EE]">Seller: {order.sellerName || `Prototype seller ${order.sellerInitials}`}</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-black text-[#68E6A0]"><ShieldCheck className="h-3.5 w-3.5" />Prototype seller</span>
        </div>
        <div className="mt-2 flex flex-col gap-1 text-[#A4AAA6]">
          <span>Identity status: {order.identityVerified ? 'Demo verified' : 'Review required'}</span>
          <span>{formatPrototypeRating(order)}</span>
        </div>
      </div>

      <div className="mt-5 border-t border-[#F4F3EE]/10 pt-5">
        <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Final total</p>
        <p className="mt-1 font-['Space_Grotesk'] text-5xl font-black text-[#F4F3EE]">SAR {order.total}</p>
      </div>
      <div className="mt-5 flex gap-3 bg-[#050606] p-4 text-sm font-semibold leading-6 text-[#A4AAA6]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#68E6A0]" />
        <p>Buyer Protection is included for this prototype checkout. No real payment or ticket transfer occurs.</p>
      </div>
      <button
        onClick={onSubmit}
        disabled={disabled || submitState === 'loading'}
        className="mt-5 min-h-12 w-full bg-[#68E6A0] px-5 text-sm font-black text-[#050606] disabled:opacity-60"
      >
        {submitState === 'loading' ? 'Processing prototype purchase...' : 'Complete Prototype Purchase'}
      </button>
      {(disabled && submitState !== 'loading') && (
        <p className="mt-3 text-xs font-bold leading-5 text-[#F2B766]">{disabledReason}</p>
      )}
    </div>
  );
}


function TextField({ label, value = '', onChange, error, disabled = false, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#F4F3EE]">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        disabled={disabled}
        className="min-h-12 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0] disabled:text-[#A4AAA6]"
        {...props}
      />
      <FieldError message={error} />
    </label>
  );
}

function CheckField({ label, checked, onChange, error }) {
  return (
    <label className="mt-3 block bg-[#050606] p-4">
      <span className="flex items-start gap-3 text-sm font-bold text-[#F4F3EE]">
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-5 w-5 accent-[#68E6A0]" />
        {label}
      </span>
      <FieldError message={error} />
    </label>
  );
}

function SummaryLine({ label, value, strong = false }) {
  return (
    <div className={`flex items-start justify-between gap-4 ${strong ? 'text-lg' : ''}`}>
      <span className="text-[#A4AAA6]">{label}</span>
      <span className="text-right font-black text-[#F4F3EE]">{value}</span>
    </div>
  );
}

function formatPrototypeRating(order) {
  if (typeof order.sellerRating === 'number') {
    const reviewLabel = order.sellerReviewCount === 1 ? 'prototype review' : 'prototype reviews';
    return `${order.sellerRating.toFixed(1)} out of 5 — ${order.sellerReviewCount} ${reviewLabel}`;
  }
  return 'Prototype seller information';
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-2 text-sm font-bold text-[#E87064]">{message}</p>;
}

function normalizeTicket(ticket) {
  if (!ticket) return null;
  const price = Number(ticket.price);
  const fee = Number(ticket.fee);
  const total = Number(ticket.total);
  if (!ticket.matchId || !ticket.listingId || !ticket.eventTitle || !ticket.venue || !ticket.section || !ticket.seat || !Number.isFinite(price) || !Number.isFinite(fee) || !Number.isFinite(total)) return null;
  return {
    matchId: ticket.matchId,
    listingId: ticket.listingId,
    matchTitle: ticket.eventTitle,
    date: ticket.date?.split('•')[0]?.trim() || 'Date to be confirmed',
    kickoff: ticket.date?.split('•')[1]?.trim() || 'Time to be confirmed',
    venue: ticket.venue,
    section: ticket.section,
    rowSeats: ticket.seat,
    locationDisplay: ticket.locationDisplay || `${ticket.section} · ${ticket.seat}`,
    quantity: ticket.quantity || 2,
    viewCategory: ticket.view || ticket.viewCategory || 'Lower sideline',
    transferMethod: ticket.transferType || ticket.transferMethod || 'Instant mobile transfer',
    sellerInitials: ticket.sellerInitials || 'AR',
    sellerId: ticket.sellerId || '',
    sellerName: ticket.sellerName || '',
    sellerRating: ticket.sellerRating || null,
    sellerReviewCount: ticket.sellerReviewCount || 0,
    sellerIdentityStatus: ticket.sellerIdentityStatus || '',
    identityVerified: ticket.identityVerified !== false,
    sellerTrust: ticket.sellerTrust || ticket.trustScore || 98,
    category: ticket.category || 'Event',
    ticketPrice: price,
    fee,
    total,
  };
}

function validateCheckout(buyer, payment) {
  const errors = {};
  if (!buyer.fullName.trim()) errors.fullName = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email)) errors.email = 'Enter a valid email address.';
  if (!buyer.countryCode.trim()) errors.countryCode = 'Enter a country code.';
  if (!/^[0-9\s-]{7,}$/.test(buyer.phone)) errors.phone = 'Enter a valid phone number.';
  if (!payment.name.trim()) errors.name = 'Enter the test card name.';
  if (payment.cardNumber.replace(/\s/g, '') !== '4242424242424242') errors.cardNumber = 'Use the test card number 4242 4242 4242 4242.';
  if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(payment.expiry)) errors.expiry = 'Enter expiry as MM / YY.';
  if (!/^\d{3,4}$/.test(payment.cvc)) errors.cvc = 'Enter a valid test CVC.';
  if (!buyer.reviewed) errors.reviewed = 'Confirm the event and ticket details before purchase.';
  if (!buyer.terms) errors.terms = 'Marketplace terms must be accepted.';
  return errors;
}

function getDisabledReason(errors) {
  if (errors.fullName || errors.email || errors.countryCode || errors.phone) return 'Complete valid buyer details to continue.';
  if (errors.name || errors.cardNumber || errors.expiry || errors.cvc) return 'Complete the test payment fields to continue.';
  if (errors.reviewed || errors.terms) return 'Accept both required confirmations to continue.';
  return '';
}

function persistPurchasedTicket(order, reference) {
  const records = readList(storageKeys.accountTickets);
  const nextRecord = {
    id: reference,
    prototype: true,
    status: 'Transfer pending',
    match: order.matchTitle,
    date: order.date,
    kickoff: order.kickoff,
    venue: order.venue,
    seat: legacySeatToDisplay({ seat: order.locationDisplay }),
    locationDisplay: order.locationDisplay,
    quantity: order.quantity,
    orderReference: reference,
    total: order.total,
    transferMethod: order.transferMethod,
    seller: `${order.sellerName || order.sellerInitials} · Prototype seller`,
    sellerId: order.sellerId,
    purchaseDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    breakdown: { ticket: order.ticketPrice, fee: order.fee },
    nextStep: 'Prototype transfer pending review. TixHub would verify transfer readiness before exposing ticket access.',
  };
  writeList(storageKeys.accountTickets, [nextRecord, ...records.filter((record) => record.id !== reference)]);
}
