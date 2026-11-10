import React, { useEffect, useState } from 'react';
import { ordersApi, reviewsApi } from '../../api/client';
import { refreshSellers } from '../../api/catalog';
import { getSellerById } from '../../data/sellers';
import GlobalHeader from '../../components/common/GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import {
  ArrowLeft,
  CheckCircle,
  Star,
  ExternalLink,
  ShieldCheck,
  Send
} from 'lucide-react';

export default function ReviewPage({
  user,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToProfile,
  onNavigateToDashboard,
  onNavigateToSettings,
  onLogout,
  onSearchSubmit,
  onNavigateBack,
  onNavigateToSellerProfile,
}) {
  const [rating, setRating] = useState(4);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState(['Ticket Scanned Successfully']);
  const [reviewText, setReviewText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [order, setOrder] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTrustScore, setNewTrustScore] = useState(null);

  // Find the delivered order to review: ?order=REF, otherwise the newest unreviewed one.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('order');
    ordersApi.mine()
      .then(({ orders }) => {
        const match = requested
          ? orders.find((item) => item.orderReference === requested)
          : orders.find((item) => item.canReview);
        setOrder(match || null);
        setLoadState(match ? 'ready' : 'empty');
      })
      .catch(() => setLoadState('error'));
  }, []);

  const seller = order ? getSellerById(order.sellerId) : null;
  const canSubmit = Boolean(order?.canReview) && !isSubmitting;

  const tagsList = [
    'Ticket Scanned Successfully',
    'Fast Transfer',
    'Accurate Seat Info',
  ];

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // FR8: save the review; the server recalculates the seller's Trust Score.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);
    setSubmitError('');
    reviewsApi.create({ orderReference: order.orderReference, rating, tags: selectedTags, comment: reviewText })
      .then(({ seller: updated }) => {
        setNewTrustScore(updated.trustScore);
        setIsSubmitted(true);
        refreshSellers();
      })
      .catch((error) => setSubmitError(error.message))
      .finally(() => setIsSubmitting(false));
  };

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE] font-sans flex flex-col justify-between selection:bg-[#68E6A0] selection:text-[#060e20]">
      {/* ── TOP NAVBAR ── */}
      <GlobalHeader
        activeTab="account"
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToEvents}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={() => {}}
        onLogout={onLogout}
        onSearchSubmit={onSearchSubmit}
      />

      {/* ── MAIN CONTAINER ── */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 py-8 sm:py-12 flex flex-col justify-center">
        <button
          onClick={() => onNavigateBack?.('stubs')}
          className="mb-4 inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-[#F4F3EE]/10 px-3 text-xs font-bold text-[#F4F3EE]/82 hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Card Container */}
        <div className="bg-[#101313]/90 border border-[#F4F3EE]/10 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">

          {/* 1. Event Attended Badge */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#68E6A0]/10 border border-[#68E6A0]/30 text-[#68E6A0] text-xs font-semibold">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{order ? `Event attended: ${order.match}` : loadState === 'loading' ? 'Loading your order...' : 'No order selected'}</span>
            </div>
          </div>

          {/* 2. Headline & Subtitle */}
          <div className="text-center space-y-1.5">
            <h1 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-bold text-[#F4F3EE] tracking-tight">
              Rate Your Experience
            </h1>
            <p className="text-xs sm:text-sm text-[#A4AAA6] leading-relaxed max-w-md mx-auto">
              Your review helps maintain our high-quality secondary market standards.
            </p>
          </div>

          {/* 3. Marketplace profile card */}
          <div className="bg-[#101313]/90 border border-[#F4F3EE]/10 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-[#F4F3EE]/14 flex-shrink-0 shadow-md bg-[#143D36] flex items-center justify-center font-['Space_Grotesk'] text-sm font-black text-[#68E6A0]">
                {seller?.initials || '--'}
              </div>
              <div>
                <h4 className="font-bold text-[#F4F3EE] text-sm sm:text-base">{seller?.displayName || 'Seller'}</h4>
                <div className="flex items-center gap-2 text-xs mt-0.5">
                  <span className="font-bold text-[#F2A623] flex items-center gap-1 font-mono">
                    Trust {seller?.trustScore ?? 'new'} <Star className="w-3 h-3 fill-[#F2A623] text-[#F2A623] inline" />
                  </span>
                  <span className="text-[#A4AAA6]/70">•</span>
                  <span className="text-[#A4AAA6]">{seller?.completedSales ?? 0} transfers</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToSellerProfile?.({ sellerId: order?.sellerId || 'seller-current', returnTo: '/review' })}
              className="text-[#68E6A0] text-xs font-semibold flex items-center gap-1 transition-colors shrink-0 hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
            >
              <span>View seller profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>


          {isSubmitted ? (
            /* Thank You State */
            <div className="bg-[#68E6A0]/10 border border-[#68E6A0]/30 rounded-2xl p-8 text-center space-y-3 animate-in fade-in zoom-in-95 duration-300" role="status" aria-live="polite">
              <div className="w-12 h-12 rounded-full bg-[#68E6A0]/20 border border-[#68E6A0]/40 flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6 text-[#68E6A0]" />
              </div>
              <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#F4F3EE]">Review Submitted!</h3>
              <p className="text-xs text-[#A4AAA6] leading-relaxed max-w-sm mx-auto">
                Thank you for helping maintain TixHub's marketplace trust standards.
                {newTrustScore !== null && ` ${seller?.displayName || 'The seller'}'s Trust Score is now ${newTrustScore}/100.`}
              </p>
              <button
                onClick={() => onNavigateBack?.('stubs')}
                className="text-xs text-[#68E6A0] font-semibold hover:underline cursor-pointer pt-2"
              >
                Back to My Tickets
              </button>
            </div>
          ) : loadState !== 'ready' || !order?.canReview ? (
            <div className="bg-[#050606] rounded-2xl p-6 text-center text-sm text-[#A4AAA6]" role="status">
              {loadState === 'loading' && 'Loading your orders...'}
              {loadState === 'error' && 'Your orders could not be loaded. Check the server and try again.'}
              {loadState === 'empty' && 'You have no delivered orders waiting for a review. Confirm a ticket as received in My Tickets first.'}
              {loadState === 'ready' && order?.reviewed && 'You have already reviewed this order. Thank you!'}
              {loadState === 'ready' && !order?.reviewed && !order?.canReview && 'You can rate the seller after you confirm the ticket was received in My Tickets.'}
            </div>
          ) : (
            /* Review Form */
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* 4. Overall Rating Stars */}
              <div className="space-y-3">
                <label className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest text-center block">
                  OVERALL RATING
                </label>
                <div className="flex items-center justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((starIndex) => {
                    const isFilled = (hoverRating || rating) >= starIndex;
                    return (
                      <button
                        key={starIndex}
                        type="button"
                        onClick={() => setRating(starIndex)}
                        onMouseEnter={() => setHoverRating(starIndex)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate seller transaction ${starIndex} out of 5`}
                        aria-pressed={rating === starIndex}
                        className="p-1 transition-transform hover:scale-110 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
                      >
                        <Star
                          className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                            isFilled
                              ? 'fill-[#F2A623] text-[#F2A623] drop-shadow-[0_0_8px_rgba(242,166,35,0.4)]'
	                              : 'text-[#F4F3EE]/18 fill-transparent'
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. What Went Well Tags */}
              <div className="space-y-3">
                <label className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest block">
                  WHAT WENT WELL?
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {tagsList.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        aria-pressed={isSelected}
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'border border-[#68E6A0] bg-[#68E6A0]/15 text-[#68E6A0] shadow-sm shadow-[#68E6A0]/20'
                            : 'border border-[#F4F3EE]/10 bg-[#050606]/60 text-[#A4AAA6] hover:border-[#F4F3EE]/14 hover:text-[#F4F3EE]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6. Written Review Optional */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest block">
                  WRITTEN REVIEW (OPTIONAL)
                </label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share more about your experience..."
                  className="w-full bg-[#050606] border border-[#F4F3EE]/10 rounded-2xl p-4 text-xs text-[#F4F3EE] placeholder:text-[#A4AAA6]/70 focus:outline-none focus:border-[#68E6A0] transition-colors resize-none h-28"
                />
              </div>

              {/* 7. Submit Button */}
              {submitError && <p role="alert" className="text-sm font-bold text-[#E87064]">{submitError}</p>}
              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full bg-[#68E6A0] hover:bg-[#059669] text-[#060e20] font-extrabold py-4 rounded-2xl shadow-[0_0_25px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2 text-sm cursor-pointer active:scale-[0.98]"
              >
                <span>{isSubmitting ? 'Submitting...' : 'Submit review'}</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* 8. Subtext Footer */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#A4AAA6]/70 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#A4AAA6]" />
            <span>Your feedback helps maintain marketplace trust in this prototype</span>
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="flex w-full flex-col items-center gap-3 border-t border-[#F4F3EE]/10 bg-[#050606] px-4 py-6 text-center text-xs text-[#A4AAA6]/70 sm:px-8">
        <BrandLogo imgClassName="h-6 w-auto object-contain" />
        <span>© 2026. All rights reserved.</span>
      </footer>
    </div>
  );
}
