import React, { useEffect, useMemo, useRef, useState } from 'react';
import GlobalHeader from '../common/GlobalHeader';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  HelpCircle,
  Loader2,
  MoreHorizontal,
  Search,
  TicketCheck,
  X,
} from 'lucide-react';
import { formatSellLocation, legacySeatToDisplay } from '../../utils/ticketLocation';

const ticketKey = 'greenticket-account-tickets-v1';
const listingKey = 'greenticket-account-listings-v1';
const draftKey = 'greenticket-sell-draft-v1';
const preferredTabKey = 'greenticket-account-preferred-tab-v1';
const correctionKey = 'greenticket-sell-correction-v1';

const sampleTickets = [
  {
    id: 'sample-ready',
    prototype: true,
    status: 'Ready',
    match: 'Riyadh Falcons vs Dammam Stars',
    date: 'Friday, 30 October',
    kickoff: '19:45',
    venue: 'King Fahd Stadium, Riyadh',
    seat: 'East Stand E1 · Row J · Seats 06-07',
    quantity: 2,
    orderReference: 'GTH-ORDER-READY',
    total: 556,
    transferMethod: 'Mobile transfer',
    seller: 'NM · Trust 94',
    purchaseDate: '12 Oct 2026',
    breakdown: { ticket: 525, fee: 31 },
    nextStep: 'This prototype ticket is marked ready. No QR code or real transfer is available in this build.',
  },
  {
    id: 'sample-concert-ready',
    prototype: true,
    status: 'Transfer pending',
    match: 'Neon Skyline Live',
    date: 'Friday, 1 November',
    kickoff: '21:00',
    venue: 'Riyadh Arena, Riyadh',
    seat: 'Lower Bowl · Section A2 · Row G · Seats 18-19',
    quantity: 2,
    orderReference: 'GTH-ORDER-CONCERT',
    total: 421,
    transferMethod: 'Digital ticket',
    seller: 'NS · Trust 96',
    purchaseDate: '13 Oct 2026',
    breakdown: { ticket: 390, fee: 31 },
    nextStep: 'Prototype transfer pending review. No real ticket transfer is available in this build.',
  },
];

const sampleListings = [
  {
    id: 'sample-active',
    prototype: true,
    status: 'Active',
    match: 'Riyadh Falcons vs Jeddah Waves',
    date: 'Saturday, 24 October at 20:30',
    venue: 'Kingdom Arena, Riyadh',
    seat: 'West Stand W1 · Row B · Seats 08-09',
    quantity: 2,
    askingPrice: 560,
    proceeds: 527,
    reference: 'GTH-LIST-ACTIVE',
    lastUpdated: '14 Oct 2026',
  },
  {
    id: 'sample-changes',
    prototype: true,
    status: 'Changes requested',
    match: 'After Hours Comedy',
    date: 'Sunday, 1 November at 21:00',
    venue: 'Jeddah Laugh House, Jeddah',
    seat: 'Main Floor · Row H · Seats 04-05',
    quantity: 2,
    askingPrice: 520,
    proceeds: 489,
    reference: 'GTH-LIST-CHANGE',
    lastUpdated: '15 Oct 2026',
    note: 'Confirm the seating area shown on the ticket evidence.',
    correction: {
      field: 'stand',
      step: 1,
      message: 'Confirm the Main Floor or Balcony area shown on the ticket evidence.',
      category: 'Theatre & Comedy',
    },
  },
];

const ticketStatuses = ['All', 'Upcoming', 'Transfer pending', 'Ready', 'Past or cancelled'];
const listingStatuses = ['All', 'Draft', 'Submitted for review', 'Verification pending', 'Changes requested', 'Active', 'Sold', 'Rejected', 'Expired'];

export default function SellerDashboardPage({
  user,
  onNavigateToMarketplace,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToProfile,
  onNavigateToDashboard,
  onNavigateToSettings,
  onNavigateToReview,
  onSearchSubmit,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState(() => {
    const preferredTab = window.localStorage.getItem(preferredTabKey);
    window.localStorage.removeItem(preferredTabKey);
    return preferredTab === 'listings' ? 'listings' : 'tickets';
  });
  const [statusFilter, setStatusFilter] = useState('All');
  const [timeFilter, setTimeFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState(null);
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawnIds, setWithdrawnIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState('');
  const [expandedCardId, setExpandedCardId] = useState('');
  const [showAllListings, setShowAllListings] = useState(false);
  const [loadState, setLoadState] = useState(() => window.localStorage.getItem('greenticket-account-force-error-v1') === 'true' ? 'error' : 'ready');

  const accountData = useMemo(() => loadAccountData(), []);
  const showSamples = accountData.showSamples;
  const storedListings = accountData.listings.filter((listing) => !withdrawnIds.includes(listing.id));
  const tickets = [...accountData.tickets, ...(showSamples ? sampleTickets : [])];
  const listings = [
    ...storedListings,
    ...(showSamples ? sampleListings.filter((listing) => !withdrawnIds.includes(listing.id)) : []),
  ];

  const filteredTickets = filterTickets(tickets, statusFilter, timeFilter, query);
  const filteredListings = filterListings(listings, statusFilter, query);
  const upcomingTickets = tickets.filter((ticket) => ticket.status !== 'Past or cancelled').length;
  const transfersPending = tickets.filter((ticket) => ticket.status === 'Transfer pending').length;
  const activeListings = storedListings.filter((listing) => listing.status === 'Active').length;
  const visibleListings = showAllListings ? filteredListings : filteredListings.slice(0, 3);
  const hiddenListingCount = Math.max(filteredListings.length - visibleListings.length, 0);

  const currentStatuses = activeTab === 'tickets' ? ticketStatuses : listingStatuses;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenMenuId('');
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const retryLoad = () => {
    setLoadState('loading');
    window.localStorage.removeItem('greenticket-account-force-error-v1');
    window.setTimeout(() => setLoadState('ready'), 500);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <GlobalHeader
        activeTab="stubs"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onSearchSubmit={onSearchSubmit}
        onLogout={onLogout}
        user={user}
      />

      <main className="mx-auto w-full max-w-[1160px] px-5 pb-12 pt-8 sm:px-8 lg:px-10">
        <header className="pb-5">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">My account</p>
          <h1 className="mt-3 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE] sm:text-5xl">Your tickets</h1>
          <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-[#A4AAA6]">
            Track purchases, ticket transfers and listings in one place.
          </p>
        </header>

        <section className="mt-3 flex flex-col gap-0 bg-[#101313] px-4 py-3 sm:flex-row sm:items-center sm:divide-x sm:divide-[#F4F3EE]/10" aria-label="Account status summaries">
          <SummaryCount label="Upcoming" value={upcomingTickets} icon={<TicketCheck className="h-4 w-4" />} />
          <SummaryCount label="Transfer pending" value={transfersPending} icon={<Clock3 className="h-4 w-4" />} />
          <SummaryCount label="Active listing" value={activeListings} icon={<CheckCircle2 className="h-4 w-4" />} />
        </section>

        <section className="mt-8">
          <div role="tablist" aria-label="Account sections" className="flex gap-2">
            <TabButton id="tickets" activeTab={activeTab} onClick={() => { setActiveTab('tickets'); setStatusFilter('All'); }}>My Tickets</TabButton>
            <TabButton id="listings" activeTab={activeTab} onClick={() => { setActiveTab('listings'); setStatusFilter('All'); }}>My Listings</TabButton>
          </div>

          <div className={`mt-5 grid gap-3 bg-[#101313] p-3 md:items-end ${activeTab === 'tickets' ? 'md:grid-cols-[180px_160px_280px]' : 'md:grid-cols-[180px_360px]'}`}>
            <label className="block">
              <span className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="min-h-11 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0]"
              >
                {currentStatuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            {activeTab === 'tickets' && (
              <label className="block">
                <span className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">When</span>
                <select
                  value={timeFilter}
                  onChange={(event) => setTimeFilter(event.target.value)}
                  className="min-h-11 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0]"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                  <option value="all">All</option>
                </select>
              </label>
            )}
            <label className="block">
              <span className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Search</span>
              <span className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A4AAA6]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Event or reference"
                  className="min-h-11 w-full bg-[#050606] pl-10 pr-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 placeholder:text-[#A4AAA6] focus:ring-2 focus:ring-[#68E6A0]"
                />
              </span>
            </label>
          </div>
        </section>

        {loadState === 'loading' && <StatePanel icon={<Loader2 className="h-5 w-5 animate-spin" />} title="Loading account records..." />}
        {loadState === 'error' && <StatePanel icon={<AlertTriangle className="h-5 w-5" />} title="Account records could not load." action="Retry" onAction={retryLoad} />}

        {loadState === 'ready' && activeTab === 'tickets' && (
          <section role="tabpanel" aria-label="My Tickets" className="mt-8 space-y-4">
            {filteredTickets.length === 0 ? (
              <EmptyState text="You haven't purchased any tickets yet." action="Browse Events" onAction={onNavigateToMarketplace} />
            ) : (
              filteredTickets.map((ticket) => (
                  <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  expanded={expandedCardId === ticket.id}
                  menuOpen={openMenuId === ticket.id}
                  onToggleExpanded={() => setExpandedCardId((current) => current === ticket.id ? '' : ticket.id)}
                  onToggleMenu={() => setOpenMenuId((current) => current === ticket.id ? '' : ticket.id)}
                  onDetail={() => {
                    setOpenMenuId('');
                    setDetail({ type: 'ticket', record: ticket });
                  }}
                />
              ))
            )}
          </section>
        )}

        {loadState === 'ready' && activeTab === 'listings' && (
          <section role="tabpanel" aria-label="My Listings" className="mt-8 space-y-4">
            {filteredListings.length === 0 ? (
              <EmptyState text="You haven't submitted any tickets for sale." action="Sell a Ticket" onAction={onNavigateToSell} />
            ) : (
              <>
                {visibleListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    menuOpen={openMenuId === listing.id}
                    onToggleMenu={() => setOpenMenuId((current) => current === listing.id ? '' : listing.id)}
                    onDetail={() => {
                      setOpenMenuId('');
                      setDetail({ type: 'listing', record: listing });
                    }}
                    onWithdraw={() => {
                      setOpenMenuId('');
                      setWithdrawTarget(listing);
                    }}
                    onSell={onNavigateToSell}
                    onRespond={() => openCorrection(listing, onNavigateToSell)}
                  />
                ))}
                {hiddenListingCount > 0 && (
                  <button onClick={() => setShowAllListings(true)} className="min-h-11 border border-[#F4F3EE]/14 px-4 text-sm font-black text-[#F4F3EE]">
                    Show more listings ({hiddenListingCount})
                  </button>
                )}
              </>
            )}
          </section>
        )}
      </main>

      {detail && <DetailDialog detail={detail} onClose={() => setDetail(null)} />}
      {withdrawTarget && (
        <WithdrawDialog
          listing={withdrawTarget}
          onCancel={() => setWithdrawTarget(null)}
          onConfirm={() => {
            setWithdrawnIds((current) => [...current, withdrawTarget.id]);
            setWithdrawTarget(null);
          }}
        />
      )}
    </div>
  );
}

function SummaryCount({ label, value, icon }) {
  return (
    <div className="flex items-center gap-3 py-2 sm:px-5 sm:first:pl-0">
      <span className="grid h-9 w-9 place-items-center bg-[#050606] text-[#68E6A0]">{icon}</span>
      <p className="text-sm font-black text-[#F4F3EE]"><span className="font-['Space_Grotesk'] text-xl">{value}</span> {label}</p>
    </div>
  );
}

function TabButton({ id, activeTab, onClick, children }) {
  const selected = id === activeTab;
  return (
    <button
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`min-h-12 px-5 text-sm font-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] ${selected ? 'bg-[#68E6A0] text-[#050606]' : 'bg-[#101313] text-[#A4AAA6]'}`}
    >
      {children}
    </button>
  );
}

function TicketCard({ ticket, expanded, menuOpen, onToggleExpanded, onToggleMenu, onDetail }) {
  const explanation = statusExplanation(ticket.status);
  const isReady = ticket.status === 'Ready';
  return (
    <article className="overflow-visible bg-[#101313]">
      <div className="grid gap-0 lg:grid-cols-[92px_minmax(0,1fr)_260px_180px]">
        <div className="flex items-center gap-3 border-b border-[#F4F3EE]/8 bg-[#0B0D0D] px-4 py-4 lg:flex-col lg:justify-center lg:border-b-0 lg:border-r">
          <div className="grid h-14 w-14 place-items-center bg-[#050606] text-center">
            <CalendarDays className="mx-auto h-4 w-4 text-[#68E6A0]" />
            <span className="mt-1 block text-[11px] font-black text-[#F4F3EE]">{shortDate(ticket.date)}</span>
          </div>
          <span className="text-xs font-black uppercase tracking-[0.14em] text-[#A4AAA6]">{eventInitials(ticket.match)}</span>
        </div>
        <div className="min-w-0 px-5 py-5">
          <StatusBadge status={ticket.status} />
          <h3 className="mt-3 font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">{ticket.match}</h3>
          <p className="mt-3 text-sm font-black text-[#F4F3EE]">{legacySeatToDisplay(ticket)}</p>
          <p className="mt-2 text-sm font-bold text-[#A4AAA6]">{formatDateTime(ticket.date, ticket.kickoff)} · {ticket.venue}</p>
          <p className={`mt-3 text-sm font-bold ${ticket.status === 'Transfer pending' ? 'text-[#F2B766]' : 'text-[#A4AAA6]'}`}>{explanation}</p>
          <button onClick={onToggleExpanded} className="mt-4 min-h-11 text-sm font-black text-[#68E6A0] sm:hidden">
            {expanded ? 'Hide details' : 'More details'}
          </button>
        </div>
        <div className={`${expanded ? 'grid' : 'hidden'} gap-2 px-5 pb-5 text-sm font-bold text-[#A4AAA6] sm:grid sm:px-0 sm:py-5`}>
            <SummaryLine label="Quantity" value={ticket.quantity} />
            <SummaryLine label="Order" value={ticket.orderReference} />
            <SummaryLine label="Transfer" value={ticket.transferMethod} />
            <SummaryLine label="Purchase date" value={ticket.purchaseDate} />
        </div>
        <div className="relative flex items-center justify-between gap-3 border-t border-[#F4F3EE]/8 px-5 py-4 lg:flex-col lg:items-end lg:justify-center lg:border-l lg:border-t-0">
          <div className="lg:text-right">
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Paid</p>
            <p className="font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">SAR {ticket.total}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onDetail} className="min-h-11 whitespace-nowrap bg-[#68E6A0] px-4 text-sm font-black text-[#050606]">{isReady ? 'Ticket details' : 'View order'}</button>
            <button onClick={onToggleMenu} aria-expanded={menuOpen} className="grid h-11 w-11 place-items-center border border-[#F4F3EE]/14 text-[#F4F3EE]" aria-label="More ticket actions">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
          {menuOpen && (
            <div className="absolute right-5 top-[calc(100%-8px)] z-20 w-48 bg-[#050606] p-2 ring-1 ring-[#F4F3EE]/10">
              <button onClick={onDetail} className="min-h-10 w-full px-3 text-left text-sm font-bold text-[#F4F3EE]">Ticket details</button>
              <button onClick={onToggleMenu} className="min-h-10 w-full px-3 text-left text-sm font-bold text-[#F4F3EE]">Get help</button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function ListingCard({ listing, menuOpen, onToggleMenu, onDetail, onWithdraw, onSell, onRespond }) {
  const canEdit = ['Draft', 'Submitted for review', 'Verification pending', 'Changes requested'].includes(listing.status);
  const canWithdraw = ['Submitted for review', 'Verification pending', 'Changes requested', 'Active'].includes(listing.status);
  const primaryAction = listingPrimaryAction(listing.status);
  return (
    <article className="bg-[#101313] p-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_230px_178px] lg:items-center">
        <div className="min-w-0 border-l-2 border-[#68E6A0]/50 pl-4">
          <StatusBadge status={listing.status} />
          <h3 className="mt-3 font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">{listing.match}</h3>
          <p className="mt-2 text-sm font-bold text-[#A4AAA6]">{formatListingDate(listing.date)} · {listing.venue}</p>
          <p className="mt-3 text-sm font-black text-[#F4F3EE]">{legacySeatToDisplay(listing)}</p>
          {listing.status === 'Changes requested' && <p className="mt-2 text-sm font-bold text-[#F2B766]">{listing.note || 'Seat evidence needs clarification.'}</p>}
        </div>
        <div className="grid gap-2 text-sm font-bold text-[#A4AAA6] sm:grid-cols-2 lg:grid-cols-1">
            <SummaryLine label="Quantity" value={listing.quantity} />
            <SummaryLine label="Asking price" value={`SAR ${listing.askingPrice}`} />
            <SummaryLine label="Seller proceeds" value={`SAR ${listing.proceeds}`} />
            <SummaryLine label="Reference" value={listing.reference} />
            <SummaryLine label="Updated" value={listing.lastUpdated} />
        </div>
        <div className="relative flex items-center gap-2 lg:justify-end">
          <button onClick={primaryAction.route === 'sell' ? (listing.status === 'Changes requested' ? onRespond : onSell) : onDetail} className="min-h-11 whitespace-nowrap bg-[#68E6A0] px-4 text-sm font-black text-[#050606]">{primaryAction.label}</button>
          <button onClick={onToggleMenu} aria-expanded={menuOpen} className="grid h-11 w-11 place-items-center border border-[#F4F3EE]/14" aria-label="More listing actions">
            <MoreHorizontal className="h-5 w-5" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-56 bg-[#050606] p-2 ring-1 ring-[#F4F3EE]/10">
              <button onClick={onDetail} className="min-h-10 w-full px-3 text-left text-sm font-bold text-[#F4F3EE]">View listing</button>
              {canEdit && <button onClick={listing.status === 'Changes requested' ? onRespond : onSell} className="min-h-10 w-full px-3 text-left text-sm font-bold text-[#F4F3EE]">{listing.status === 'Changes requested' ? 'Respond' : 'Edit details'}</button>}
              {canWithdraw && <button onClick={onWithdraw} className="min-h-10 w-full px-3 text-left text-sm font-bold text-[#E87064]">Withdraw listing</button>}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function StatusBadge({ status }) {
  const Icon = status === 'Ready' || status === 'Active' ? CheckCircle2 : status === 'Past or cancelled' ? TicketCheck : Clock3;
  const tone = status === 'Changes requested' || status === 'Transfer pending' || status === 'Submitted for review' || status === 'Verification pending'
    ? 'text-[#F2B766]'
    : status === 'Rejected' || status === 'Expired'
      ? 'text-[#E87064]'
      : 'text-[#68E6A0]';
  return (
    <span className="inline-flex items-center gap-2 bg-[#050606] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#F4F3EE]">
      <Icon className={`h-4 w-4 ${tone}`} />
      {status}
    </span>
  );
}

function DetailDialog({ detail, onClose }) {
  const record = detail.record;
  const isTicket = detail.type === 'ticket';
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => dialogRef.current?.focus(), 0);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={isTicket ? 'Ticket details' : 'Listing details'} className="fixed inset-0 z-50 grid place-items-end bg-black/65 p-0 sm:place-items-center sm:p-6">
      <div ref={dialogRef} tabIndex={-1} className="max-h-[92vh] w-full max-w-[700px] overflow-y-auto bg-[#101313] p-5 outline-none sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">{isTicket ? 'Ticket details' : 'Listing details'}</p>
            <h2 className="mt-2 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">{record.match}</h2>
            <div className="mt-3"><StatusBadge status={record.status} /></div>
          </div>
          <button onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center border border-[#F4F3EE]/14" aria-label="Close details">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-6 grid gap-4">
          <section className="bg-[#050606] p-4">
            <h3 className="text-xs font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Event and ticket</h3>
            <div className="mt-4 grid gap-3 text-sm font-bold text-[#A4AAA6]">
              <SummaryLine label="Date and venue" value={isTicket ? `${formatDateTime(record.date, record.kickoff)} · ${record.venue}` : `${formatListingDate(record.date)} · ${record.venue}`} />
              <SummaryLine label="Seats" value={legacySeatToDisplay(record)} />
              <SummaryLine label="Quantity" value={record.quantity} />
            </div>
          </section>
          {isTicket ? (
            <section className="bg-[#050606] p-4">
              <h3 className="text-xs font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Order and transfer</h3>
              <div className="mt-4 grid gap-3 text-sm font-bold text-[#A4AAA6]">
              <SummaryLine label="Seller" value={record.seller} />
              <SummaryLine label="Ticket price" value={`SAR ${record.breakdown.ticket}`} />
              <SummaryLine label="Marketplace fee" value={`SAR ${record.breakdown.fee}`} />
              <SummaryLine label="Order reference" value={record.orderReference} />
              <SummaryLine label="Transfer status" value={record.status} />
              </div>
              <p className="mt-4 bg-[#101313] p-4 text-sm font-semibold leading-6 text-[#F4F3EE]">{record.nextStep}</p>
            </section>
          ) : (
            <section className="bg-[#050606] p-4">
              <h3 className="text-xs font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Review and price</h3>
              <div className="mt-4 grid gap-3 text-sm font-bold text-[#A4AAA6]">
              <SummaryLine label="Asking price" value={`SAR ${record.askingPrice}`} />
              <SummaryLine label="Estimated proceeds" value={`SAR ${record.proceeds}`} />
              <SummaryLine label="Submission reference" value={record.reference} />
              <SummaryLine label="Review status" value={record.status} />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function openCorrection(listing, onNavigateToSell) {
  const correction = listing.correction || {
    field: 'stand',
    step: 1,
    message: listing.note || 'Confirm the ticket location details requested by the reviewer.',
  };
  window.localStorage.setItem(correctionKey, JSON.stringify({
    ...correction,
    match: listing.match,
    venue: listing.venue,
  }));
  onNavigateToSell();
}

function WithdrawDialog({ listing, onCancel, onConfirm }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Withdraw listing confirmation" className="fixed inset-0 z-50 grid place-items-end bg-black/65 p-0 sm:place-items-center sm:p-6">
      <div className="w-full max-w-lg bg-[#101313] p-5 sm:p-6">
        <AlertTriangle className="h-7 w-7 text-[#F2B766]" />
        <h2 className="mt-4 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">Withdraw listing?</h2>
        <p className="mt-3 text-sm font-semibold leading-6 text-[#A4AAA6]">
          This will remove {listing.reference} from active prototype review queues on this device. It will not affect real tickets or payments.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button onClick={onCancel} className="min-h-12 border border-[#F4F3EE]/14 px-4 text-sm font-black text-[#F4F3EE]">Cancel</button>
          <button onClick={onConfirm} className="min-h-12 bg-[#E87064] px-4 text-sm font-black text-[#050606]">Confirm withdrawal</button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ text, action, onAction }) {
  return (
    <div className="bg-[#101313] p-6">
      <HelpCircle className="h-7 w-7 text-[#68E6A0]" />
      <p className="mt-4 text-lg font-black text-[#F4F3EE]">{text}</p>
      <button onClick={onAction} className="mt-5 min-h-12 bg-[#68E6A0] px-5 text-sm font-black text-[#050606]">{action}</button>
    </div>
  );
}

function StatePanel({ icon, title, action, onAction }) {
  return (
    <div className="mt-6 flex items-center gap-3 bg-[#101313] p-5 text-sm font-black text-[#F4F3EE]">
      {icon}
      <span>{title}</span>
      {action && <button onClick={onAction} className="ml-auto min-h-10 border border-[#F4F3EE]/14 px-4 text-sm font-black">{action}</button>}
    </div>
  );
}

function SummaryLine({ label, value }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-4">
      <span className="shrink-0">{label}</span>
      <span className="min-w-0 break-words text-right font-black text-[#F4F3EE] sm:whitespace-nowrap">{value}</span>
    </div>
  );
}

function statusExplanation(status) {
  if (status === 'Transfer pending') return "The seller's transfer is being reviewed.";
  if (status === 'Ready') return 'Your ticket details are ready to view.';
  if (status === 'Past or cancelled') return 'This event has passed.';
  return 'Order status is available for review.';
}

function listingPrimaryAction(status) {
  if (status === 'Draft') return { label: 'Continue draft', route: 'sell' };
  if (status === 'Changes requested') return { label: 'Respond', route: 'sell' };
  if (status === 'Submitted for review' || status === 'Verification pending') return { label: 'Review status', route: 'detail' };
  return { label: 'View listing', route: 'detail' };
}

function shortDate(date) {
  const parts = String(date).replace(',', '').split(' ');
  return parts.length >= 3 ? `${parts[1]} ${parts[2].slice(0, 3)}` : 'Date';
}

function eventInitials(title) {
  const words = String(title).replace(/\bvs\b/gi, '').split(/[\s·:]+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join('') || 'GT';
}

function formatDateTime(date, kickoff) {
  return `${date} · ${kickoff}`;
}

function formatListingDate(value) {
  const text = String(value || '');
  const isoMatch = text.match(/^(\d{4}-\d{2}-\d{2}) at (.+)$/);
  if (isoMatch) return `${humanDate(isoMatch[1])} · ${isoMatch[2]}`;
  return text.replace(' at ', ' · ');
}

function filterTickets(tickets, status, time, query) {
  const normalized = query.trim().toLowerCase();
  return tickets.filter((ticket) => {
    const matchesStatus = status === 'All' || ticket.status === status;
    const matchesTime = time === 'all' || (time === 'past' ? ticket.status === 'Past or cancelled' : ticket.status !== 'Past or cancelled');
    const matchesQuery = !normalized || `${ticket.match} ${ticket.orderReference}`.toLowerCase().includes(normalized);
    return matchesStatus && matchesTime && matchesQuery;
  });
}

function filterListings(listings, status, query) {
  const normalized = query.trim().toLowerCase();
  return listings.filter((listing) => {
    const matchesStatus = status === 'All' || listing.status === status;
    const matchesQuery = !normalized || `${listing.match} ${listing.reference}`.toLowerCase().includes(normalized);
    return matchesStatus && matchesQuery;
  });
}

function loadAccountData() {
  return {
    tickets: readArray(ticketKey),
    listings: [...readDraft(), ...readArray(listingKey)],
    showSamples: window.localStorage.getItem('greenticket-account-show-samples-v1') !== 'false',
  };
}

function readArray(key) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function readDraft() {
  try {
    const draft = JSON.parse(window.localStorage.getItem(draftKey) || 'null');
    if (!draft?.form) return [];
    const form = draft.form;
    return [{
      id: 'draft-local',
      status: 'Draft',
      match: form.awayTeam ? `${form.homeTeam || 'Event'} · ${form.awayTeam}` : (form.homeTeam || 'Event not set'),
      date: `${humanDate(form.matchDate) || 'Date not set'} · ${form.kickoff || 'Time not set'}`,
      venue: `${form.stadium || 'Venue not set'}, ${form.city || 'City not set'}`,
      seat: formatSellLocation(form),
      quantity: form.quantity || 1,
      askingPrice: Number(form.price || 0),
      proceeds: Math.max(Number(form.price || 0) - Math.round(Number(form.price || 0) * 0.06), 0),
      reference: 'DRAFT-SAVED-LOCAL',
      lastUpdated: 'Saved on this device',
    }];
  } catch {
    return [];
  }
}

function humanDate(value) {
  if (!value) return '';
  const [year, month, day] = String(value).split('-').map(Number);
  if (!year || !month || !day) return String(value);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}
