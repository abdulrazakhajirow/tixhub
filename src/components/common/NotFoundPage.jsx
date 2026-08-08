import React from 'react';
import GlobalHeader from './GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import { ShoppingBag, Leaf } from 'lucide-react';

export default function NotFoundPage({
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth
}) {
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 font-sans flex flex-col justify-between selection:bg-[#10B981] selection:text-[#060e20] relative overflow-hidden">
      {/* ── TOP NAVIGATION BAR ── */}
      <GlobalHeader
        activeTab="marketplace"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToEvents}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
      />

      {/* ── CENTER HERO SECTION ── */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-12 flex flex-col items-center justify-center text-center relative z-10 my-auto">

        {/* Background Giant 404 Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none -z-10 opacity-20">
          <span className="font-mono text-[220px] sm:text-[340px] font-black text-slate-700 tracking-tighter leading-none">
            404
          </span>
        </div>

        {/* Center Leaf Glass Card */}
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-[#0F172A]/90 border border-slate-800/80 shadow-2xl flex items-center justify-center backdrop-blur-xl relative mx-auto mb-8 group hover:border-[#34D399]/50 transition-colors">
          {/* Subtle Glow Behind Leaf */}
          <div className="absolute w-16 h-16 rounded-full bg-[#34D399]/20 blur-xl group-hover:bg-[#34D399]/35 transition-all" />
          
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#34D399]/15 border border-[#34D399]/30 flex items-center justify-center text-[#34D399] relative z-10 shadow-lg">
            <Leaf className="w-8 h-8 sm:w-9 sm:h-9 fill-[#34D399] text-[#34D399]" />
          </div>
        </div>

        {/* Headline */}
        <h1 className="font-['Space_Grotesk'] text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight">
          This page took a <span className="italic text-[#34D399] font-extrabold">detour.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-400 text-sm sm:text-base font-medium max-w-md mx-auto leading-relaxed mt-4">
          We couldn't find the location you're looking for. Let's get you back to the sustainable marketplace.
        </p>

        {/* Glowing Back to Marketplace Button */}
        <button
          onClick={onNavigateToMarketplace}
          className="bg-[#34D399] hover:bg-[#10B981] text-slate-950 font-extrabold text-sm sm:text-base px-8 py-4 rounded-2xl shadow-[0_0_35px_rgba(52,211,153,0.35)] transition-all cursor-pointer inline-flex items-center justify-center gap-2.5 active:scale-[0.98] mt-8"
        >
          <ShoppingBag className="w-5 h-5 fill-slate-950 text-slate-950" />
          <span>Back to Marketplace</span>
        </button>

        {/* Error Code Subtext */}
        <span className="text-slate-600 font-mono text-xs tracking-[0.25em] uppercase font-bold text-center mt-14 block">
          ERROR CODE: 404
        </span>
      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full bg-[#0B1120] border-t border-slate-800/80 px-4 sm:px-8 py-8 text-xs text-slate-400 mt-12 relative z-10">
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
