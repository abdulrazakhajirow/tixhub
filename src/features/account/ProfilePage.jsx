import React, { useEffect, useState } from 'react';
import { accountApi } from '../../api/client';
import GlobalHeader from '../../components/common/GlobalHeader';
import { getSellerProfileById } from '../../data/matchDetails';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  ExternalLink,
  MapPin,
  Share2,
  Star,
  UserRoundCheck,
  Ticket
} from 'lucide-react';

export default function ProfilePage({
  user,
  sellerId,
  isPublicSeller = false,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  _onNavigateToDetail,
  onNavigateToStubs,

  onNavigateToDashboard,
  onNavigateToSettings,
  onNavigateToReview,
  onLogout,
  onSearchSubmit,
  onNavigateBack,
  onNavigateToSellerProfile,
}) {
  const sellerProfile = isPublicSeller || sellerId ? getSellerProfileById(sellerId) : null;
  const isPublic = Boolean((isPublicSeller || sellerId) && sellerProfile);

  // My Profile: everything below comes from GET /api/account (database).
  const [accountData, setAccountData] = useState(null);
  const [loadState, setLoadState] = useState(isPublic ? 'ready' : 'loading');
  useEffect(() => {
    if (isPublic) return;
    accountApi.get()
      .then((data) => {
        setAccountData(data);
        setLoadState('ready');
      })
      .catch(() => setLoadState('error'));
  }, [isPublic]);

  const privateReviews = (accountData?.reviews || []).map((review) => ({
    id: review.id,
    reference: `REVIEW-${review.id}`,
    rating: review.rating,
    comment: review.comment,
    timeAgo: timeAgo(review.createdAt),
  }));
  const visibleReviews = isPublic ? sellerProfile?.reviews || [] : privateReviews;
  const profileName = isPublic ? sellerProfile?.name : (accountData?.account.name || user?.name || '');
  const [shareStatus, setShareStatus] = useState('');
  const publicSellerId = sellerId || accountData?.account.sellerId || 'seller-current';
  const seller = accountData?.seller;
  const activity = [
    ...(accountData?.recentOrders || []).map((order) => ({
      id: `order-${order.orderReference}`,
      category: `Bought · ${order.status}`,
      title: order.match,
      date: `${order.date} · ${order.kickoff}`,
      venue: order.venue,
      price: `SAR ${order.total}`,
      onOpen: onNavigateToStubs,
    })),
    ...(accountData?.recentListings || []).map((listing) => ({
      id: `listing-${listing.id}`,
      category: `Selling · ${listing.status}`,
      title: listing.match,
      date: listing.date,
      venue: listing.venue,
      price: `SAR ${listing.askingPrice}`,
      onOpen: onNavigateToDashboard,
    })),
  ];
  const publicProfilePath = `/sellers/${publicSellerId}`;

  const sharePublicProfile = async () => {
    const url = `${window.location.origin}${publicProfilePath}`;
    try {
      await navigator.clipboard?.writeText(url);
      setShareStatus('Public profile link copied');
    } catch {
      setShareStatus('Public profile link ready');
    }
  };


  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] pb-20 text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606] md:pb-0">
      <GlobalHeader
        activeTab="account"
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToEvents}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToProfile={() => {}}
        onNavigateToReview={onNavigateToReview}
        onLogout={onLogout}
        onSearchSubmit={onSearchSubmit}
      />

      <main className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 lg:px-10">
        <button
          onClick={() => onNavigateBack?.('dashboard')}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/12 px-3 text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <section className="mt-8 grid gap-5 rounded-[24px] border border-[#F4F3EE]/10 bg-[#101313] p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[22px] border border-[#68E6A0]/26 bg-[#143D36] font-['Space_Grotesk'] text-3xl font-black text-[#68E6A0]">
              {!isPublic && accountData?.account.avatarUrl
                ? <img src={accountData.account.avatarUrl} alt={profileName} className="h-full w-full rounded-[22px] object-cover" />
                : (isPublic ? (sellerProfile.initials || 'SL') : profileName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase())}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">{isPublic ? 'Verified Seller Profile' : 'My Profile'}</p>
              <h1 className="mt-2 font-['Space_Grotesk'] text-4xl font-black leading-none text-[#F4F3EE] sm:text-6xl">{profileName}</h1>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-black uppercase tracking-[0.12em] text-[#A4AAA6]">
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#68E6A0]/24 px-3 text-[#68E6A0]"><BadgeCheck className="h-3.5 w-3.5" />{isPublic || seller?.identityStatus === 'Identity checked' ? 'Identity verified' : 'Account active'}</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#F4F3EE]/12 px-3"><Star className="h-3.5 w-3.5 fill-[#F2B766] text-[#F2B766]" />{isPublic ? `${sellerProfile.trustScore}% trust score` : (seller?.trustScore != null ? `Trust Score ${seller.trustScore}/100` : 'New seller · no Trust Score yet')}</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#F4F3EE]/12 px-3"><Ticket className="h-3.5 w-3.5 text-[#68E6A0]" />{isPublic ? `${sellerProfile.completedTransfers} verified transfers` : `${seller?.completedSales ?? 0} sales · member since ${accountData ? new Date(accountData.account.memberSince).getFullYear() : '—'}`}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={sharePublicProfile}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#F4F3EE]/14 px-5 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
            >
              <Share2 className="h-4 w-4" />
              Share profile
            </button>
            {!isPublic && (
              <button
                type="button"
                onClick={() => onNavigateToSellerProfile?.({ sellerId: publicSellerId, returnTo: '/profile' })}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#68E6A0]/35 px-5 text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
              >
                <ExternalLink className="h-4 w-4" />
                Preview public profile
              </button>
            )}
            {!isPublic && (
              <button onClick={onNavigateToSettings} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#68E6A0] px-5 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                <UserRoundCheck className="h-4 w-4" />
                Edit settings
              </button>
            )}
            {shareStatus && <p className="text-xs font-bold text-[#A4AAA6]" role="status">{shareStatus}</p>}
          </div>
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#101313] p-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-['Space_Grotesk'] text-2xl font-black">Verified reviews</h2>
              {!isPublic && <button onClick={onNavigateToReview} className="text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Rate</button>}
            </div>
            <div className="mt-5 space-y-3">
              {!isPublic && loadState === 'loading' && <p className="text-sm font-semibold text-[#A4AAA6]">Loading your reviews...</p>}
              {!isPublic && loadState === 'error' && <p className="text-sm font-semibold text-[#E87064]">Your profile could not be loaded. Check that the server is running.</p>}
              {!isPublic && loadState === 'ready' && visibleReviews.length === 0 && (
                <p className="rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4 text-sm font-semibold text-[#A4AAA6]">No reviews yet. Buyers can rate you after they receive tickets you sold.</p>
              )}
              {visibleReviews.map((review) => (
                <article key={review.id} className="rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex text-[#F2B766]">{Array.from({ length: review.rating }).map((_, index) => <Star key={index} className="h-3.5 w-3.5 fill-current" />)}</div>
                    <span className="font-mono text-[11px] font-black uppercase text-[#A4AAA6]">{review.reference}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-6 text-[#F4F3EE]/82">“{review.comment}”</p>
                  <p className="mt-3 text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Verified buyer · {review.timeAgo}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#101313] p-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-['Space_Grotesk'] text-2xl font-black">{isPublic ? 'Active listings' : 'Marketplace activity'}</h2>
              <button onClick={onNavigateToMarketplace} className="text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Browse events</button>
            </div>
            <div className="mt-5 grid gap-3">
              {!isPublic && loadState === 'ready' && activity.length === 0 && (
                <p className="rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4 text-sm font-semibold text-[#A4AAA6]">No orders or listings yet. Buy or sell a ticket to see your activity here.</p>
              )}
              {activity.map((item) => (
                <button key={item.id} onClick={() => (item.onOpen || onNavigateToEvents)?.()} className="grid gap-3 rounded-[16px] border border-[#F4F3EE]/10 bg-[#050606] p-4 text-left hover:border-[#68E6A0]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] sm:grid-cols-[1fr_auto]">
                  <span className="min-w-0">
                    <span className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">{item.category}</span>
                    <span className="mt-2 block font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">{item.title}</span>
                    <span className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold text-[#A4AAA6]">
                      <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" />{item.date}</span>
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{item.venue}</span>
                    </span>
                  </span>
                  <span className="flex items-center justify-between gap-3 sm:block sm:text-right">
                    <span className="block text-xs font-black uppercase tracking-[0.14em] text-[#A4AAA6]">{isPublic ? 'From' : 'Price'}</span>
                    <span className="block text-xl font-black text-[#F2B766]">{item.price}</span>
                    <ExternalLink className="h-4 w-4 text-[#68E6A0] sm:ml-auto sm:mt-3" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function timeAgo(date) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days >= 14 ? 's' : ''} ago`;
  return `${Math.floor(days / 30)} month${days >= 60 ? 's' : ''} ago`;
}
