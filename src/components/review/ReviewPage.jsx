import React, { useState } from 'react';
import GlobalHeader from '../common/GlobalHeader';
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
}) {
  const [rating, setRating] = useState(4);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState(['Ticket Scanned Successfully']);
  const [reviewText, setReviewText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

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

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 font-sans flex flex-col justify-between selection:bg-[#10B981] selection:text-[#060e20]">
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
          className="mb-4 inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-slate-800 px-3 text-xs font-bold text-slate-300 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Card Container */}
        <div className="bg-[#0F172A]/90 border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">

          {/* 1. Event Attended Badge */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] text-xs font-semibold">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Event Attended: Eco-Vibe Music Festival</span>
            </div>
          </div>

          {/* 2. Headline & Subtitle */}
          <div className="text-center space-y-1.5">
            <h1 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Rate Your Experience
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
              Your review helps maintain our high-quality secondary market standards.
            </p>
          </div>

          {/* 3. Marketplace profile card */}
          <div className="bg-[#131E36]/90 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-slate-700 flex-shrink-0 shadow-md">
                <img
                  src="/PHOTO-2026-07-26-01-35-47.jpg"
                  alt="Alex Rivera"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm sm:text-base">Noura Almasri</h4>
                <div className="flex items-center gap-2 text-xs mt-0.5">
                  <span className="font-bold text-[#F2A623] flex items-center gap-1 font-mono">
                    4.8 <Star className="w-3 h-3 fill-[#F2A623] text-[#F2A623] inline" />
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-400">128 Sales</span>
                </div>
              </div>
            </div>

            <button className="text-[#10B981] hover:text-[#4edea3] text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0">
              <span>View profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {isSubmitted ? (
            /* Thank You State */
            <div className="bg-[#10B981]/10 border border-[#10B981]/30 rounded-2xl p-8 text-center space-y-3 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-12 h-12 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6 text-[#10B981]" />
              </div>
              <h3 className="font-['Space_Grotesk'] text-xl font-bold text-white">Review Submitted!</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                Thank you for helping maintain Green Ticket Hub's high marketplace trust standards.
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="text-xs text-[#10B981] font-semibold hover:underline cursor-pointer pt-2"
              >
                Edit your review
              </button>
            </div>
          ) : (
            /* Review Form */
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* 4. Overall Rating Stars */}
              <div className="space-y-3">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest text-center block">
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
                        className="p-1 transition-transform hover:scale-110 cursor-pointer focus:outline-none"
                      >
                        <Star
                          className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                            isFilled
                              ? 'fill-[#F2A623] text-[#F2A623] drop-shadow-[0_0_8px_rgba(242,166,35,0.4)]'
                              : 'text-slate-700 fill-transparent'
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
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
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
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'border border-[#10B981] bg-[#10B981]/15 text-[#10B981] shadow-sm shadow-[#10B981]/20'
                            : 'border border-slate-800 bg-[#0B1120]/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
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
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                  WRITTEN REVIEW (OPTIONAL)
                </label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share more about your experience..."
                  className="w-full bg-[#0B1120] border border-slate-800 rounded-2xl p-4 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#10B981] transition-colors resize-none h-28"
                />
              </div>

              {/* 7. Submit Button */}
              <button
                type="submit"
                className="w-full bg-[#10B981] hover:bg-[#059669] text-[#060e20] font-extrabold py-4 rounded-2xl shadow-[0_0_25px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2 text-sm cursor-pointer active:scale-[0.98]"
              >
                <span>Submit review</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* 8. Subtext Footer */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>Your feedback helps maintain marketplace trust in this prototype</span>
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full bg-[#0B1120] border-t border-slate-800/80 px-4 sm:px-8 py-6 text-center text-slate-500 text-xs font-mono">
        © 2026 Green Ticket Hub. All rights reserved.
      </footer>
    </div>
  );
}
