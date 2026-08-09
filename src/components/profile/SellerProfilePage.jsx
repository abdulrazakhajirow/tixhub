import React from 'react';
import GlobalHeader from '../common/GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import {
  ArrowLeft,
  Check,
  Star,
  Share2,
  Calendar,
  MapPin,
  Ticket,
  ChevronDown,
} from 'lucide-react';

export default function SellerProfilePage({
  user,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToDetail,
  onNavigateToStubs,
  onNavigateToDashboard,
  onNavigateToSettings,
  onNavigateToReview,
  onLogout,
  onSearchSubmit,
  onNavigateBack,
}) {
  const profileName = user?.name || 'Noura Almasri';
  const reviews = [
    {
      id: 1,
      reviewId: '#ET-4921-X',
      rating: 5,
      comment: 'Fast transfer, exactly as described! Would definitely buy again from Alex.',
      timeAgo: '2 DAYS AGO',
    },
    {
      id: 2,
      reviewId: '#ET-8832-L',
      rating: 5,
      comment: 'Great seller, very responsive. The eco-impact report was included as promised.',
      timeAgo: '1 WEEK AGO',
    },
    {
      id: 3,
      reviewId: '#ET-1109-A',
      rating: 5,
      comment: 'Seamless experience. Alex made the resale process feel safe and transparent.',
      timeAgo: '2 WEEKS AGO',
    },
  ];

  const sellerListings = [
    {
      id: 1,
      title: 'Digital Echoes Festival',
      date: 'Sep 14, 2024',
      venue: 'Echo Arena, Dubai',
      price: '450',
      currency: 'SAR',
      image: '/PHOTO-2026-07-26-01-36-12.jpg',
    },
    {
      id: 2,
      title: 'AFC Champions League',
      date: 'Oct 02, 2024',
      venue: 'King Fahd Stadium',
      price: '280',
      currency: 'SAR',
      image: '/PHOTO-2026-07-26-01-35-47.jpg',
    },
    {
      id: 3,
      title: 'GreenTech Summit',
      date: 'Nov 12, 2024',
      venue: 'Riyadh Intl. Center',
      price: '150',
      currency: 'SAR',
      image: '/PHOTO-2026-07-26-01-36-00.jpg',
    },
    {
      id: 4,
      title: 'Midnight Jazz Sessions',
      date: 'Dec 20, 2024',
      venue: 'The Blue Lounge',
      price: '195',
      currency: 'SAR',
      image: '/venue-map.jpg',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 font-sans flex flex-col justify-between selection:bg-[#10B981] selection:text-[#060e20]">
      {/* ── TOP NAVIGATION BAR ── */}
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

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <button
          onClick={() => onNavigateBack?.('dashboard')}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-800 px-3 text-xs font-bold text-slate-300 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* ── 1. PROFILE HERO BANNER ── */}
        <div className="bg-[#0E172F]/90 border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            {/* Avatar with Double Green Ring & Verification Checkmark */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-[#34D399]/40 p-1 flex-shrink-0 shadow-xl">
              <img
                src="/PHOTO-2026-07-26-01-35-47.jpg"
                alt={profileName}
                className="w-full h-full object-cover rounded-full"
              />
              <div className="absolute bottom-0 right-0 bg-[#34D399] text-[#0B1120] rounded-full p-1 border-2 border-[#0E172F] shadow-md">
                <Check className="w-3.5 h-3.5" strokeWidth={3} />
              </div>
            </div>

            {/* Seller Name & Metadata Badges */}
            <div className="space-y-2">
              <h1 className="font-['Space_Grotesk'] text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                {profileName}
              </h1>
              <div className="flex items-center justify-center sm:justify-start gap-2.5 text-xs text-slate-400 flex-wrap">
                <div className="flex items-center gap-1 font-bold text-[#F2A623]">
                  <span className="font-mono text-sm">4.8</span>
                  <div className="flex text-xs">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-3 h-3 fill-[#F2A623] text-[#F2A623]" />
                    ))}
                  </div>
                </div>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Ticket className="w-3.5 h-3.5 text-slate-400" />
                  <span>128 completed marketplace orders</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Member since 2024</span>
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
            <button className="flex-1 sm:flex-initial bg-[#141E34] border border-slate-700/80 hover:bg-slate-800 text-slate-200 text-xs font-bold px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2">
              <Share2 className="w-4 h-4 text-slate-400" />
              <span>Share Profile</span>
            </button>
            <button className="flex-1 sm:flex-initial bg-[#34D399] hover:bg-[#10B981] text-slate-950 font-extrabold text-xs px-6 py-3 rounded-xl shadow-lg shadow-[#34D399]/25 transition-all cursor-pointer flex items-center justify-center gap-2">
              <Check className="w-4 h-4" />
              <span>My Profile</span>
            </button>
          </div>
        </div>

        {/* ── 2. TWO-COLUMN GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* LEFT COLUMN: Buyer Reviews (4 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">
                Buyer Reviews
              </h3>
              <button className="text-[#34D399] hover:underline text-xs font-bold cursor-pointer">
                View All
              </button>
            </div>

            {/* Reviews Stack */}
            <div className="space-y-3.5">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#0E172F]/70 border border-slate-800 rounded-2xl p-4.5 space-y-2.5 shadow-md"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex text-xs">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#F2A623] text-[#F2A623]" />
                      ))}
                    </div>
                    <span className="text-slate-500 font-mono text-[11px] font-bold">
                      ID: {rev.reviewId}
                    </span>
                  </div>

                  <p className="italic text-xs text-slate-300 leading-relaxed font-sans">
                    "{rev.comment}"
                  </p>

                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                    VERIFIED BUYER • {rev.timeAgo}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Marketplace activity (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">
              My marketplace activity
            </h3>

            {/* 4 Listings Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sellerListings.map((item) => (
                <div
                  key={item.id}
                  onClick={onNavigateToDetail}
                  className="bg-[#0E172F]/90 border border-slate-800 rounded-2xl overflow-hidden shadow-lg hover:border-[#34D399]/60 transition-all cursor-pointer group flex relative"
                >
                  {/* Left Thumbnail Image */}
                  <div className="w-28 sm:w-32 h-32 flex-shrink-0 relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0E172F]/40" />
                  </div>

                  {/* Center Details */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between min-w-0 pr-1">
                    <div className="space-y-1">
                      <h4 className="font-['Space_Grotesk'] text-sm font-bold text-white group-hover:text-[#34D399] transition-colors leading-tight truncate">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono pt-1">
                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{item.date}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 font-sans truncate">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{item.venue}</span>
                      </div>
                    </div>
                  </div>

                  {/* Perforated Stub Line & Notches */}
                  <div className="relative flex flex-col justify-center items-center px-1">
                    <div className="h-full w-px border-r border-dashed border-slate-800" />
                    {/* Top Notch Cutout */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#0B1120]" />
                    {/* Bottom Notch Cutout */}
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#0B1120]" />
                  </div>

                  {/* Right Price Column */}
                  <div className="w-20 bg-[#0B1226]/80 flex flex-col items-center justify-center p-2 text-center flex-shrink-0">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold block mb-0.5">
                      PRICE
                    </span>
                    <span className="font-mono text-xl font-bold text-[#34D399] leading-none">
                      {item.price}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 font-bold mt-1">
                      {item.currency}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* View All Listings Button */}
            <div className="pt-2 text-center">
              <button className="bg-[#131E36] hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-xs font-bold px-6 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2">
                <span>View All Listings</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full bg-[#0B1120] border-t border-slate-800/80 px-4 sm:px-8 py-8 text-xs text-slate-400 mt-16">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <BrandLogo />
            <p className="text-slate-500 text-[11px]">
              © 2026 Green Ticket Hub Resale. Sustainable. Secure. Community-Driven.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs text-slate-400">
            <a href="#terms" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#eco" className="hover:text-white transition-colors">Eco Commitment</a>
            <a href="#sellers" className="hover:text-white transition-colors">Verified Sellers</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
