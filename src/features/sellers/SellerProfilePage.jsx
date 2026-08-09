import React from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import { getSellerProfileById } from '../../data/matchDetails';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  ExternalLink,
  ShieldCheck,
  Star,
  Ticket,
  AlertCircle
} from 'lucide-react';

export default function SellerProfilePage({
  sellerId,
  returnTo,
  user,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToDashboard,
  onNavigateToProfile,
  onNavigateToSettings,
  onNavigateToReview,
  onLogout,
  onSearchSubmit,
  onNavigateBack,
  onNavigateToDetail,
}) {
  const seller = getSellerProfileById(sellerId);
  const isFound = Boolean(seller && seller.isFound !== false);

  const handleReturn = () => {
    if (returnTo) {
      window.history.pushState({}, '', returnTo);
      window.dispatchEvent(new PopStateEvent('popstate'));
    } else if (onNavigateBack) {
      onNavigateBack('events');
    } else {
      onNavigateToEvents?.();
    }
  };

  if (!isFound) {
    return (
      <div className="min-h-screen bg-[#050606] text-[#F4F3EE]">
        <GlobalHeader
          activeTab="marketplace"
          user={user}
          onNavigateToMarketplace={onNavigateToMarketplace}
          onNavigateToEvents={onNavigateToEvents}
          onNavigateToSell={onNavigateToSell}
          onNavigateToAuth={onNavigateToAuth}
          onNavigateToStubs={onNavigateToStubs}
          onNavigateToDashboard={onNavigateToDashboard}
          onNavigateToProfile={onNavigateToProfile}
          onNavigateToSettings={onNavigateToSettings}
          onNavigateToReview={onNavigateToReview}
          onLogout={onLogout}
          onSearchSubmit={onSearchSubmit}
        />
        <main className="mx-auto w-full max-w-[1180px] px-5 py-16 text-center sm:px-8">
          <div className="mx-auto max-w-md rounded-[24px] border border-[#F4F3EE]/10 bg-[#101313] p-8">
            <AlertCircle className="mx-auto h-12 w-12 text-[#F2B766]" />
            <h1 className="mt-4 font-['Space_Grotesk'] text-3xl font-black">Seller Profile Not Found</h1>
            <p className="mt-3 text-sm font-semibold text-[#A4AAA6]">
              The seller reference <code className="text-[#68E6A0]">{sellerId || 'unknown'}</code> does not exist in the active prototype registry.
            </p>
            <button
              onClick={handleReturn}
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#68E6A0] px-6 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Marketplace
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] pb-20 text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606] md:pb-0">
      <GlobalHeader
        activeTab="marketplace"
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToEvents}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onLogout={onLogout}
        onSearchSubmit={onSearchSubmit}
      />

      <main className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 lg:px-10">
        <button
          onClick={handleReturn}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/12 px-4 text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          {returnTo?.includes('checkout') ? 'Return to Checkout' : returnTo?.includes('events') ? 'Return to Event Listing' : 'Back'}
        </button>

        {/* Public Seller Banner */}
        <section className="mt-6 grid gap-5 rounded-[24px] border border-[#F4F3EE]/10 bg-[#101313] p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[22px] border border-[#68E6A0]/26 bg-[#143D36] font-['Space_Grotesk'] text-3xl font-black text-[#68E6A0]">
              {seller.initials || 'SL'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Public Seller Profile</span>
                <span className="rounded-full bg-[#68E6A0]/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#68E6A0]">Prototype Data</span>
              </div>
              <h1 className="mt-2 font-['Space_Grotesk'] text-4xl font-black leading-none text-[#F4F3EE] sm:text-5xl">{seller.name}</h1>
              <p className="mt-2 text-sm font-semibold text-[#A4AAA6]">{seller.bio || 'Verified TixHub prototype ticket seller.'}</p>
              
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#A4AAA6]">
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#68E6A0]/24 px-3 text-[#68E6A0]"><BadgeCheck className="h-3.5 w-3.5" />Identity Verified (Prototype)</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#F4F3EE]/12 px-3"><Star className="h-3.5 w-3.5 fill-[#F2B766] text-[#F2B766]" />{seller.trustScore}% Simulated Trust</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#F4F3EE]/12 px-3"><Ticket className="h-3.5 w-3.5 text-[#68E6A0]" />{seller.completedTransfers} Transfers</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#F4F3EE]/12 px-3"><Calendar className="h-3.5 w-3.5" />Joined {seller.memberSince || '2024'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Reviews and Active Listings */}
        <section className="mt-6 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          {/* Reviews Panel */}
          <div className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#101313] p-5">
            <h2 className="font-['Space_Grotesk'] text-2xl font-black">Verified Feedback</h2>
            <div className="mt-5 space-y-3">
              {seller.reviews && seller.reviews.length > 0 ? (
                seller.reviews.map((review) => (
                  <article key={review.id} className="rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex text-[#F2B766]">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="font-mono text-[11px] font-black uppercase text-[#A4AAA6]">{review.reference}</span>
                    </div>
                    <p className="mt-3 text-sm font-semibold leading-6 text-[#F4F3EE]/82">“{review.comment}”</p>
                    <p className="mt-3 text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Verified Buyer · {review.timeAgo}</p>
                  </article>
                ))
              ) : (
                <div className="rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-6 text-center">
                  <ShieldCheck className="mx-auto h-8 w-8 text-[#A4AAA6]" />
                  <p className="mt-2 text-sm font-bold text-[#A4AAA6]">No reviews submitted for this seller yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Active Listings Panel */}
          <div className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#101313] p-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-['Space_Grotesk'] text-2xl font-black">Active Listings</h2>
              <button onClick={onNavigateToEvents} className="text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Browse All Events</button>
            </div>
            <div className="mt-5 grid gap-3">
              {seller.activeListings && seller.activeListings.length > 0 ? (
                seller.activeListings.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onNavigateToDetail?.({ id: item.eventId })}
                    className="grid gap-3 rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4 text-left hover:border-[#68E6A0]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] sm:grid-cols-[1fr_auto]"
                  >
                    <span className="min-w-0">
                      <span className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">{item.category}</span>
                      <span className="mt-2 block font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">{item.title}</span>
                      <span className="mt-2 block text-xs font-bold text-[#A4AAA6]">{item.venue}</span>
                    </span>
                    <span className="flex items-center justify-between gap-3 sm:block sm:text-right">
                      <span className="block text-xs font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Price</span>
                      <span className="block text-xl font-black text-[#F2B766]">{item.price}</span>
                      <ExternalLink className="h-4 w-4 text-[#68E6A0] sm:ml-auto sm:mt-3" />
                    </span>
                  </button>
                ))
              ) : (
                <div className="rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-6 text-center">
                  <Ticket className="mx-auto h-8 w-8 text-[#A4AAA6]" />
                  <p className="mt-2 text-sm font-bold text-[#A4AAA6]">No active listings currently posted by this seller.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
