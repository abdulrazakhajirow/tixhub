import React, { useState } from 'react';
import GlobalHeader from '../common/GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import {
  ArrowLeft,
  ShieldCheck,
  TrendingUp,
  Clock,
  HelpCircle,
  RefreshCw,
  MessageSquare
} from 'lucide-react';

export default function TicketDetailPage({ onNavigateToMarketplace, onNavigateToAuth, onNavigateToSell }) {
  const [selectedSection] = useState('A2');
  const [isPurchased, setIsPurchased] = useState(false);

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 font-sans selection:bg-[#1FCB8C] selection:text-[#0B1120] flex flex-col justify-between">
      {/* 1. TOP GLOBAL NAVIGATION HEADER */}
      <GlobalHeader
        activeTab="events"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
      />

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-8 lg:px-12 py-8 flex-1 space-y-8">
        {/* Back to Browse Navigation */}
        <div>
          <button
            onClick={onNavigateToMarketplace}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1FCB8C] hover:text-[#1bb87e] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to browse</span>
          </button>
        </div>

        {/* TOP LAYOUT GRID: Left Split Stub Hero + Right Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 8 COLUMNS: Split Ticket Hero & Image-Based Venue Map */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* 2. HERO TICKET STUB SHOWCASE (Split Ticket Design) */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col md:flex-row text-slate-900">
              
              {/* Far Left Side Cutout Notch */}
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#0B1120] rounded-full z-20" />
              {/* Far Right Side Cutout Notch */}
              <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#0B1120] rounded-full z-20" />

              {/* Left Section with Paper Grain Texture Background */}
              <div className="flex-1 p-6 sm:p-8 space-y-5 bg-[#E2E8F0] bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:16px_16px] relative">
                {/* Badges Bar */}
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 text-[#0F766E] text-[10px] font-extrabold tracking-wider uppercase">
                    OFFICIAL RESALE
                  </span>
                  <span className="font-mono text-xs text-slate-600 font-bold tracking-widest">
                    #GT-8849-WEM
                  </span>
                </div>

                {/* Event Headline */}
                <div>
                  <h1 className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-black italic tracking-tight text-slate-900 leading-none">
                    Summer Beats Festival
                  </h1>
                </div>

                {/* Event Details Grid */}
                <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-1">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">Date</span>
                    <span className="font-extrabold text-slate-900">AUG 12, 2026</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">Time</span>
                    <span className="font-extrabold text-slate-900">14:00 PM</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">Venue</span>
                    <span className="font-extrabold text-slate-900">WEMBLEY STADIUM</span>
                  </div>
                </div>

                {/* Large Seat Location Numbers */}
                <div className="pt-2 grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 block">SECTION</span>
                    <span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-black text-slate-900">
                      {selectedSection}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 block">ROW</span>
                    <span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-black text-slate-900">
                      12
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 block">SEAT</span>
                    <span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-black text-slate-900">
                      45
                    </span>
                  </div>
                </div>
              </div>

              {/* Center Perforated Line */}
              <div className="relative flex flex-col justify-center items-center bg-[#E2E8F0]">
                <div className="hidden md:block w-px h-full border-r-2 border-dashed border-slate-400" />
              </div>

              {/* Right Pure Crisp White Pricing & Action Section */}
              <div className="w-full md:w-72 bg-white p-6 sm:p-8 flex flex-col justify-between text-slate-900 space-y-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono tracking-widest uppercase text-slate-400 block font-bold">
                    TOTAL PRICE
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-4xl sm:text-5xl font-extrabold text-[#F2A623]">
                      545
                    </span>
                    <span className="font-mono text-xl font-bold text-[#F2A623]">SAR</span>
                  </div>
                  <span className="text-xs text-slate-500 block">Eco-fee included</span>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => setIsPurchased(true)}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold text-sm shadow-[0_4px_20px_rgba(31,203,140,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isPurchased ? 'Ticket reserved!' : 'Buy this ticket'}</span>
                  </button>
                  <p className="text-xs text-slate-400 text-center font-medium italic">
                    Secure checkout powered by GreenPay
                  </p>
                </div>
              </div>
            </div>

            {/* VENUE MAP CARD */}
            <div className="bg-[#141B2E] p-6 rounded-2xl border border-slate-800 space-y-5 shadow-xl">
              {/* Header Row */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h3 className="font-['Space_Grotesk'] text-[20px] font-bold text-white">
                    Venue map
                  </h3>
                  <p className="text-sm text-slate-400 mt-0.5">
                    Your seat in Section {selectedSection}
                  </p>
                </div>
                <span className="bg-[#1FCB8C]/10 border border-[#1FCB8C]/30 text-[#1FCB8C] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                  PRIME VIEW
                </span>
              </div>

              {/* Map Image */}
              <div className="rounded-xl overflow-hidden border border-slate-800/60">
                <img
                  src="/stadium-map.png"
                  alt="Stadium Venue Map — Section A2"
                  className="w-full h-auto block select-none"
                  draggable={false}
                />
              </div>
            </div>

          </div>

          {/* RIGHT 4 COLUMNS: Sidebar Trust & Demand Cards */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Card 1: Seller Trust */}
            <div className="bg-[#141B2E] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 flex items-center justify-center text-[#1FCB8C]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Seller trust</h4>
                  <p className="text-xs text-slate-400">Verified individual seller</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Rating</span>
                  <div className="flex items-center gap-1 font-bold text-[#F2A623]">
                    <span>4.8</span>
                    <div className="flex text-xs">★★★★★</div>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Sales</span>
                  <span className="font-mono font-bold text-white">120+ successful</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#0B1120] border border-slate-800 text-xs italic text-[#1FCB8C]">
                "Reliable seller with quick transfers and excellent communication."
              </div>
            </div>

            {/* Card 2: Demand High */}
            <div className="bg-[#141B2E] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#E24B4A]" />
                  <h4 className="font-bold text-sm text-white">Demand high</h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E24B4A]/20 text-[#E24B4A] text-[10px] font-bold uppercase tracking-wider">
                  HOT TICKET
                </span>
              </div>

              {/* Animated Demand Bar Graph */}
              <div className="space-y-2">
                <div className="flex items-end gap-1.5 h-10 pt-2">
                  <div className="flex-1 bg-slate-800 h-4 rounded-t-sm" />
                  <div className="flex-1 bg-slate-800 h-5 rounded-t-sm" />
                  <div className="flex-1 bg-slate-800 h-6 rounded-t-sm" />
                  <div className="flex-1 bg-[#1FCB8C]/60 h-8 rounded-t-sm" />
                  <div className="flex-1 bg-[#1FCB8C] h-10 rounded-t-sm animate-pulse" />
                  <div className="flex-1 bg-[#E24B4A] h-9 rounded-t-sm" />
                </div>
                <p className="text-xs font-bold text-slate-200">
                  8 people <span className="text-slate-400 font-normal">viewing right now</span>
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
                <span className="text-slate-400">Last sold:</span>
                <span className="font-mono font-bold text-[#F2A623]">530 SAR</span>
              </div>
            </div>

            {/* Card 3: Fair Price Guide */}
            <div className="bg-[#141B2E] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#F2A623]" />
                <h4 className="font-bold text-sm text-white">Fair price guide</h4>
              </div>

              {/* Price Range Meter */}
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Avg. market range</span>
                  <span className="text-[#F2A623]">505 - 580 SAR</span>
                </div>
                <div className="h-2.5 w-full bg-[#0B1120] rounded-full p-0.5 relative overflow-hidden">
                  <div className="h-full w-2/3 ml-auto mr-4 bg-gradient-to-r from-teal-500 via-[#1FCB8C] to-emerald-400 rounded-full" />
                  <div className="absolute top-0 bottom-0 left-1/2 w-1.5 bg-[#F2A623] rounded-full shadow-md" />
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Based on historical data for Section {selectedSection}, this ticket is priced <span className="text-[#1FCB8C] font-bold">competitively</span>.
              </p>
            </div>

            {/* Card 4: Need Help Links */}
            <div className="bg-[#141B2E] border border-slate-800 rounded-3xl p-6 space-y-3 shadow-xl">
              <h5 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2 font-bold">
                Need help?
              </h5>

              <a
                href="#guarantee"
                className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-[#1FCB8C] transition-colors py-1"
              >
                <HelpCircle className="w-4 h-4 text-[#1FCB8C]" />
                <span>Buyer protection guarantee</span>
              </a>
              <a
                href="#transfer"
                className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-[#1FCB8C] transition-colors py-1"
              >
                <RefreshCw className="w-4 h-4 text-[#1FCB8C]" />
                <span>Ticket transfer process</span>
              </a>
              <a
                href="#support"
                className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-[#1FCB8C] transition-colors py-1"
              >
                <MessageSquare className="w-4 h-4 text-[#1FCB8C]" />
                <span>Contact seller support</span>
              </a>
            </div>

          </div>
        </div>
      </main>

      {/* 5. FOOTER */}
      <footer className="w-full bg-[#0B1120] border-t border-slate-800/80 mt-16 px-4 sm:px-8 lg:px-12 py-12 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-slate-400 leading-relaxed">
              The sustainable way to experience live events. Empowering fans with fair pricing and carbon-neutral ticketing.
            </p>
          </div>

          {/* Col 2: Company */}
          <div className="space-y-3">
            <h5 className="font-mono uppercase tracking-wider text-[#1FCB8C] font-bold">Company</h5>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#terms" className="hover:text-white transition-colors">Terms of service</a></li>
              <li><a href="#privacy" className="hover:text-white transition-colors">Privacy policy</a></li>
              <li><a href="#eco" className="hover:text-white transition-colors">Eco-impact</a></li>
            </ul>
          </div>

          {/* Col 3: Support */}
          <div className="space-y-3">
            <h5 className="font-mono uppercase tracking-wider text-[#1FCB8C] font-bold">Support</h5>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#guarantee" className="hover:text-white transition-colors">Buyer guarantee</a></li>
              <li><a href="#help" className="hover:text-white transition-colors">Help center</a></li>
              <li><a href="#seller" className="hover:text-white transition-colors">Seller hub</a></li>
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="space-y-3">
            <h5 className="font-mono uppercase tracking-wider text-[#1FCB8C] font-bold">Newsletter</h5>
            <p className="text-slate-400">Stay updated on the latest sustainable festivals.</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <input
                type="email"
                placeholder="Email address"
                className="w-full px-3 py-2 bg-[#141B2E] border border-slate-800 rounded-xl text-white outline-none focus:border-[#1FCB8C]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold rounded-xl transition-all cursor-pointer"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-800/80 mt-10 pt-6 text-center text-slate-500 text-[11px] font-mono">
          © 2026 Green Ticket Hub. Reliably energetic ticketing.
        </div>
      </footer>
    </div>
  );
}
