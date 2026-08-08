import React from 'react';
import GlobalHeader from '../common/GlobalHeader';
import { CheckCircle, Calendar, Download, Leaf, Smartphone } from 'lucide-react';

export default function OrderConfirmationPage({ onNavigateToMarketplace, onNavigateToSell, onNavigateToAuth }) {
  return (
    <div className="bg-[#0B1120] min-h-screen text-slate-100 font-sans flex flex-col justify-between">
      <GlobalHeader
        activeTab="stubs"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
      />

      <div className="max-w-md mx-auto w-full px-4 py-12 space-y-8 flex-1">

        {/* ── 1. HERO HEADER ── */}
        <div className="text-center space-y-4">
          {/* Animated Checkmark Badge */}
          <div className="relative inline-flex items-center justify-center">
            <div className="absolute w-24 h-24 rounded-full bg-[#1FCB8C]/20 animate-ping" />
            <div className="absolute w-20 h-20 rounded-full bg-[#1FCB8C]/10" />
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#1FCB8C] to-[#0F766E] flex items-center justify-center shadow-[0_0_40px_rgba(31,203,140,0.4)]">
              <CheckCircle className="w-8 h-8 text-[#0B1120]" strokeWidth={2.5} />
            </div>
          </div>

          <h1 className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-white tracking-tight pt-2">
            Order confirmed!
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">
            We've sent your digital pass and confirmation receipt to your email.
          </p>
          <span className="inline-block text-xs text-slate-400 font-mono tracking-wider bg-[#141B2E] px-3 py-1.5 rounded-full border border-slate-800">
            Order #GTH-8849-WEM
          </span>
        </div>

        {/* ── 2. TICKET PASS CARD ── */}
        <div className="bg-[#141B2E] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">

          {/* Event Cover Image */}
          <div className="relative h-44 overflow-hidden">
            <img
              src="/PHOTO-2026-07-26-01-36-12.jpg"
              alt="Summer Beats Festival"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141B2E]/90 via-transparent to-transparent" />
            {/* CONFIRMED Badge */}
            <span className="absolute top-4 right-4 bg-[#1FCB8C] text-[#0B1120] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-lg shadow-[#1FCB8C]/30">
              CONFIRMED
            </span>
          </div>

          {/* Ticket Info Section */}
          <div className="p-6 space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#1FCB8C]">
                YOUR EVENT
              </span>
              <h3 className="text-xl font-bold text-white mt-1 font-['Space_Grotesk']">
                Summer Beats Festival
              </h3>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-3 gap-y-4 gap-x-4">
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">DATE</span>
                <span className="text-sm font-bold text-white">Aug 12, 2026</span>
              </div>
              <div className="col-span-2">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">VENUE</span>
                <span className="text-sm font-bold text-white">Wembley Stadium</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">SECTION</span>
                <span className="text-sm font-bold text-white">A2</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">SEAT</span>
                <span className="text-sm font-bold text-white">45</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">GATE</span>
                <span className="text-sm font-bold text-white">Gate 4</span>
              </div>
            </div>
          </div>

          {/* Perforated Cutout Divider */}
          <div className="relative py-1">
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#0B1120] rounded-full" />
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#0B1120] rounded-full" />
            <div className="border-t-2 border-dashed border-slate-700 mx-6" />
          </div>

          {/* Barcode / QR Code Area */}
          <div className="px-6 pb-6 pt-4 space-y-3">
            {/* SVG Barcode */}
            <div className="bg-white rounded-xl p-4 flex flex-col items-center gap-3">
              <svg viewBox="0 0 200 60" className="w-full h-14">
                {[
                  2,6,8,11,13,16,18,19,22,25,27,30,33,35,37,39,41,43,46,48,
                  51,54,56,58,61,63,65,68,70,73,75,78,80,82,85,87,89,92,94,
                  97,100,102,104,107,109,111,114,116,119,121,124,126,128,131,
                  133,136,138,140,143,145,148,150,153,155,157,160,162,165,167,
                  170,172,174,177,179,182,184,187,189,192,194,197
                ].map((x, i) => (
                  <rect
                    key={i}
                    x={x}
                    y="4"
                    width={i % 3 === 0 ? 2.5 : 1.5}
                    height={i % 7 === 0 ? 48 : 42}
                    rx="0.5"
                    fill="#0B1120"
                  />
                ))}
              </svg>
              <span className="text-[10px] text-slate-600 font-mono tracking-[0.3em] uppercase">
                GTH-8849-WEM-A2-45
              </span>
            </div>
            <p className="text-center text-[11px] text-slate-400">
              Scan at entry gate • Refreshes for anti-fraud security
            </p>
          </div>
        </div>

        {/* ── 3. DIGITAL WALLET & ACTION BUTTONS ── */}
        <div className="space-y-3">
          {/* Apple Wallet */}
          <button className="w-full bg-black hover:bg-slate-900 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2.5 shadow-lg transition-all cursor-pointer border border-slate-700/50">
            <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.62-.75 1.04-1.8.92-2.85-.9.04-2 .6-2.64 1.35-.58.67-1.08 1.75-.95 2.78 1.01.08 2.05-.53 2.67-1.28z" />
            </svg>
            <span>Add to Apple Wallet</span>
          </button>

          {/* Google Pay */}
          <button className="w-full bg-[#141B2E] hover:bg-slate-800 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2.5 shadow-lg transition-all cursor-pointer border border-slate-800">
            <Smartphone className="w-5 h-5 text-slate-300" />
            <span>Save to Google Pay</span>
          </button>

          {/* Secondary Utilities Row */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141B2E] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-all cursor-pointer text-sm font-medium">
              <Calendar className="w-4 h-4" />
              <span>Add to calendar</span>
            </button>
            <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141B2E] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-all cursor-pointer text-sm font-medium">
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* ── 4. ECO-IMPACT SUMMARY CARD ── */}
        <div className="bg-[#141B2E] border border-[#1FCB8C]/30 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 flex items-center justify-center flex-shrink-0">
            <Leaf className="w-5 h-5 text-[#1FCB8C]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#1FCB8C]">100% carbon offset validated</h4>
            <p className="text-xs text-slate-400 leading-relaxed mt-0.5">
              Your purchase supported global reforesting initiatives.
            </p>
          </div>
        </div>

        {/* Back to Browse */}
        <div className="text-center pt-2">
          <button
            onClick={onNavigateToMarketplace}
            className="text-sm text-[#1FCB8C] hover:text-[#1bb87e] font-semibold transition-colors cursor-pointer"
          >
            ← Back to marketplace
          </button>
        </div>
      </div>
    </div>
  );
}
