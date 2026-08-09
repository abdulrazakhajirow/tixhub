import React from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import { ArrowLeft, Calendar, ExternalLink, ShieldCheck, Star, TicketCheck, UserRoundCheck } from 'lucide-react';
import { getActiveListingsForSeller, getSellerById } from '../../data/sellers';

function safeInternalReturn(rawReturnTo, fallback = '/events') {
  if (!rawReturnTo) return fallback;
  try {
    const decoded = decodeURIComponent(rawReturnTo);
    if (!decoded.startsWith('/') || decoded.startsWith('//') || decoded.includes('://')) return fallback;
    return decoded;
  } catch {
    return fallback;
  }
}

export default function PublicSellerProfilePage({
  sellerId,
  returnTo,
  user,
  onNavigateToLanding,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToDashboard,
  onNavigateToProfile,
  onNavigateToSettings,
  onNavigateToReview,
  onNavigateToSupport,
  onSearchSubmit,
  onLogout,
  onNavigateToPath,
  onNavigateToDetail,
}) {
  const seller = getSellerById(sellerId);
  const activeListings = seller ? getActiveListingsForSeller(seller.id) : [];
  const fallbackReturn = activeListings[0] ? `/events/${activeListings[0].eventId}?listing=${activeListings[0].id}` : '/events';
  const safeReturn = safeInternalReturn(returnTo, fallbackReturn);

  const shellProps = {
    activeTab: 'marketplace',
    user,
    onNavigateToLanding,
    onNavigateToMarketplace,
    onNavigateToEvents,
    onNavigateToSell,
    onNavigateToAuth,
    onNavigateToStubs,
    onNavigateToDashboard,
    onNavigateToProfile,
    onNavigateToSettings,
    onNavigateToReview,
    onNavigateToSupport,
    onSearchSubmit,
    onLogout,
  };

  if (!seller) {
    return (
      <div className="min-h-screen overflow-x-hidden bg-[#050606] pb-20 text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606] md:pb-0">
        <GlobalHeader {...shellProps} />
        <main className="mx-auto w-full max-w-[900px] px-5 py-10 sm:px-8 lg:px-10">
          <button onClick={() => onNavigateToPath?.('/events')} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/12 px-3 text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
            <ArrowLeft className="h-4 w-4" />
            Browse events
          </button>
          <section className="mt-8 rounded-[24px] border border-[#F4F3EE]/10 bg-[#101313] p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Seller not found</p>
            <h1 className="mt-3 font-['Space_Grotesk'] text-4xl font-black leading-none text-[#F4F3EE] sm:text-6xl">This seller profile is unavailable.</h1>
            <p className="mt-4 max-w-2xl text-sm font-semibold leading-6 text-[#A4AAA6]">
              The seller ID does not exist in this prototype dataset. The route is safe to open directly and does not fall back to a private profile.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => onNavigateToPath?.('/events')} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#68E6A0] px-6 text-sm font-black text-[#050606]">Browse events</button>
              <button onClick={() => onNavigateToPath?.(safeReturn)} className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#F4F3EE]/14 px-6 text-sm font-black text-[#F4F3EE]">Return to ticket</button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const hasRating = typeof seller.rating === 'number';

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] pb-20 text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606] md:pb-0">
      <GlobalHeader {...shellProps} />
      <main className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 lg:px-10">
        <button
          onClick={() => onNavigateToPath?.(safeReturn)}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/12 px-3 text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to ticket
        </button>

        <section className="mt-8 grid gap-6 rounded-[24px] border border-[#F4F3EE]/10 bg-[#101313] p-5 sm:p-7 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[24px] border border-[#68E6A0]/28 bg-[#143D36] font-['Space_Grotesk'] text-3xl font-black text-[#68E6A0]">
              {seller.initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Public seller profile</p>
              <h1 className="mt-2 font-['Space_Grotesk'] text-4xl font-black leading-none text-[#F4F3EE] sm:text-6xl">{seller.displayName}</h1>
              <p className="mt-4 max-w-2xl text-sm font-semibold leading-6 text-[#A4AAA6]">{seller.trustExplanation}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#A4AAA6]">
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#68E6A0]/24 px-3 text-[#68E6A0]"><UserRoundCheck className="h-3.5 w-3.5" />{seller.identityStatus}</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#F4F3EE]/12 px-3"><Calendar className="h-3.5 w-3.5" />Member since {seller.memberSince}</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#F4F3EE]/12 px-3"><TicketCheck className="h-3.5 w-3.5" />{seller.completedSales} prototype sales</span>
              </div>
            </div>
          </div>

          <aside className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#050606] p-5">
            <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Seller rating</p>
            <p className="mt-2 font-['Space_Grotesk'] text-4xl font-black text-[#F2B766]">{hasRating ? seller.rating.toFixed(1) : 'New'}</p>
            <p className="mt-1 text-sm font-bold text-[#A4AAA6]">{hasRating ? `${seller.rating.toFixed(1)} out of 5 · ${seller.reviewCount} verified reviews` : 'No verified reviews yet'}</p>
            <p className="mt-5 text-[11px] font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Marketplace signal</p>
            <p className="mt-2 text-sm font-bold text-[#F4F3EE]">{seller.responseLabel}</p>
          </aside>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#101313] p-5">
            <h2 className="font-['Space_Grotesk'] text-2xl font-black">Verified buyer reviews</h2>
            {seller.reviews.length ? (
              <div className="mt-5 space-y-3">
                {seller.reviews.map((review) => (
                  <article key={review.id} className="rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-black text-[#F2B766]"><Star className="h-4 w-4 fill-current" />{review.rating} out of 5</span>
                      <span className="text-xs font-bold text-[#A4AAA6]">{review.date}</span>
                    </div>
                    <p className="mt-3 text-sm font-semibold leading-6 text-[#F4F3EE]/82">“{review.text}”</p>
                    <p className="mt-3 text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">{review.buyer}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-5">
                <p className="font-black text-[#F4F3EE]">No verified reviews yet.</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">This seller exists in the prototype but has not received public buyer reviews.</p>
              </div>
            )}
          </div>

          <div className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#101313] p-5">
            <h2 className="font-['Space_Grotesk'] text-2xl font-black">Active listings</h2>
            {activeListings.length ? (
              <div className="mt-5 grid gap-3">
                {activeListings.map((listing) => (
                  <button
                    key={listing.id}
                    onClick={() => {
                      if (onNavigateToPath) {
                        onNavigateToPath(`/events/${listing.eventId}?listing=${listing.id}`);
                        return;
                      }
                      onNavigateToDetail?.({ id: listing.eventId });
                    }}
                    className="grid gap-3 rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4 text-left hover:border-[#68E6A0]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] sm:grid-cols-[1fr_auto]"
                  >
                    <span>
                      <span className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">{listing.eventTitle}</span>
                      <span className="mt-2 block font-['Space_Grotesk'] text-xl font-black">{listing.stand} Stand · Section {listing.section}</span>
                      <span className="mt-2 block text-sm font-bold text-[#A4AAA6]">{listing.date} · Row {listing.row} · Seats {listing.seats}</span>
                    </span>
                    <span className="text-left sm:text-right">
                      <span className="block text-xs font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Total</span>
                      <span className="block text-2xl font-black text-[#F2B766]">SAR {listing.price + listing.fee}</span>
                      <span className="mt-2 inline-flex items-center gap-1 text-sm font-black text-[#68E6A0]">View ticket <ExternalLink className="h-3.5 w-3.5" /></span>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-5">
                <p className="font-black text-[#F4F3EE]">No active listings.</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">This seller has no active prototype listings available right now.</p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-[20px] border border-[#68E6A0]/20 bg-[#143D36]/30 p-5">
          <div className="flex gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#68E6A0]" />
            <div>
              <h2 className="font-['Space_Grotesk'] text-2xl font-black">Marketplace safety</h2>
              <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">
                Public seller profiles show prototype reputation signals only. They never include private contact details, payment information, account settings or security controls.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
