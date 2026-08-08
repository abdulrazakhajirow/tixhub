import React from 'react';
import BrandLogo from '../auth/BrandLogo';
import {
  LayoutGrid, List, DollarSign, BarChart3, HelpCircle, LogOut,
  Bell, Settings, Search, SlidersHorizontal, ChevronLeft, ChevronRight,
  PlusCircle, ShieldCheck, CheckCircle, MoreHorizontal, Flame
} from 'lucide-react';

const LISTINGS = [
  {
    id: 1,
    name: 'Riyadh Soundstorm 2024',
    date: 'Dec 14, 2024',
    venue: 'Banban, Riyadh',
    price: '1,250',
    currency: 'SAR',
    status: 'AVAILABLE',
    demandLevel: 5,
    demandLabel: 'Extreme',
    image: '/PHOTO-2026-07-26-01-36-12.jpg',
  },
  {
    id: 2,
    name: 'The Phantom of the Opera',
    date: 'Nov 22, 2024',
    venue: 'Dubai Opera',
    price: '850',
    currency: 'SAR',
    status: 'SOLD',
    demandLevel: 3,
    demandLabel: 'High',
    image: '/PHOTO-2026-07-26-01-36-00.jpg',
  },
  {
    id: 3,
    name: 'Al Nassr vs Al Hilal',
    date: 'Dec 01, 2024',
    venue: 'King Fahd Stadium',
    price: '2,100',
    currency: 'SAR',
    status: 'AVAILABLE',
    demandLevel: 4,
    demandLabel: 'Very High',
    image: '/PHOTO-2026-07-26-01-35-47.jpg',
  },
];

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'listings', label: 'Listings', icon: List, badge: '5' },
  { id: 'sales', label: 'Sales', icon: DollarSign },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'support', label: 'Support', icon: HelpCircle },
];

function DemandBars({ level, max = 5 }) {
  return (
    <div className="flex items-end gap-[3px] h-4">
      {Array.from({ length: max }).map((_, i) => (
        <div
          key={i}
          className={`w-[4.5px] rounded-sm transition-all ${
            i < level
              ? 'bg-gradient-to-t from-[#1FCB8C] to-[#1bb87e]'
              : 'bg-slate-700/60'
          }`}
          style={{ height: `${36 + i * 16}%` }}
        />
      ))}
    </div>
  );
}

export default function SellerDashboardPage({ onNavigateToMarketplace, onNavigateToSell }) {
  return (
    <div className="bg-[#0B1120] min-h-screen text-slate-100 relative overflow-x-hidden flex font-sans">

      {/* ── 1. SIDEBAR ── */}
      <aside className="hidden lg:flex w-64 bg-[#141B2E] border-r border-slate-800/80 p-6 flex-col justify-between flex-shrink-0 relative z-10">
        {/* Top */}
        <div className="space-y-8">
          {/* Brand Logo matching buyer-facing pages */}
          <div onClick={onNavigateToMarketplace}>
            <BrandLogo />
          </div>

          {/* Nav Menu */}
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === 'dashboard';
              return (
                <button
                  key={item.id}
                  className={`w-full flex items-center justify-between rounded-xl px-4 py-3 text-sm transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1FCB8C]/15 text-[#1FCB8C] border border-[#1FCB8C]/30 font-medium'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-[18px] h-[18px]" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="bg-[#0B1120] text-slate-300 px-2 py-0.5 rounded-full text-xs font-mono border border-slate-800">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout */}
        <button className="flex items-center gap-2.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 text-sm font-medium transition-all cursor-pointer px-4 py-2.5 rounded-xl">
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </aside>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">

        {/* ── TOP HEADER BAR ── */}
        <header className="w-full border-b border-slate-800/80 px-6 sm:px-8 py-3.5 flex items-center justify-between bg-[#0B1120]/90 backdrop-blur-md">
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <span className="text-[#1FCB8C] font-semibold border-b-2 border-[#1FCB8C] pb-1 cursor-default">Dashboard</span>
            <span className="text-slate-400 hover:text-slate-200 cursor-pointer transition-colors">Listings</span>
            <span className="text-slate-400 hover:text-slate-200 cursor-pointer transition-colors">Sales</span>
            <span className="text-slate-400 hover:text-slate-200 cursor-pointer transition-colors">Analytics</span>
          </nav>
          <div className="flex items-center gap-3">
            <button className="text-slate-400 hover:text-white transition-colors p-1.5 hover:bg-slate-800/50 rounded-lg">
              <Bell className="w-[18px] h-[18px]" />
            </button>
            <button className="text-slate-400 hover:text-white transition-colors p-1.5 hover:bg-slate-800/50 rounded-lg">
              <Settings className="w-[18px] h-[18px]" />
            </button>
            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-slate-700 shadow-lg ring-2 ring-[#1FCB8C]/20 ring-offset-2 ring-offset-[#0B1120]">
              <img src="/PHOTO-2026-07-26-01-35-47.jpg" alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        {/* ── SCROLLABLE MAIN ── */}
        <main className="flex-1 overflow-y-auto px-6 sm:px-8 py-8 space-y-7">

          {/* ── 2. PROFILE WELCOME BANNER ── */}
          <div className="bg-[#141B2E] border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
            <div className="flex items-center gap-5 relative z-10">
              {/* Avatar with PRO badge */}
              <div className="relative flex-shrink-0">
                <div className="w-[76px] h-[76px] rounded-2xl overflow-hidden border-2 border-slate-700 shadow-xl">
                  <img src="/PHOTO-2026-07-26-01-35-47.jpg" alt="Alex" className="w-full h-full object-cover" />
                </div>
                <span className="absolute -bottom-1.5 -right-1.5 bg-[#1FCB8C] text-[#0B1120] font-mono font-bold text-[9px] tracking-wider uppercase px-2 py-[3px] rounded-md shadow-lg">
                  PRO
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-white tracking-tight">
                  Welcome back, Alex
                </h2>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 bg-[#1FCB8C]/10 text-[#1FCB8C] border border-[#1FCB8C]/20 px-3 py-1 rounded-full text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified seller
                  </span>
                  <span className="text-sm text-slate-400">
                    <span className="font-bold text-[#F2A623]">4.8</span>{' '}
                    <span className="text-[#F2A623]">★</span>{' '}
                    <span className="text-slate-400">(128 reviews)</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── 3. METRICS CARDS GRID ── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

            {/* Card 1: TOTAL SALES */}
            <div className="bg-[#141B2E] border border-slate-800 rounded-2xl p-6 shadow-xl group relative overflow-hidden">
              <div className="flex justify-between items-start relative z-10">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">TOTAL SALES</span>
                <div className="w-9 h-9 rounded-xl bg-[#1FCB8C]/10 border border-[#1FCB8C]/20 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-[#1FCB8C]" />
                </div>
              </div>
              <div className="flex items-baseline gap-2.5 mt-4 relative z-10">
                <span className="font-mono text-4xl font-bold text-white tracking-tight">24</span>
                <span className="text-xs font-bold text-[#1FCB8C] bg-[#1FCB8C]/10 px-2 py-0.5 rounded-full">+12%</span>
              </div>
              {/* SVG Sparkline */}
              <svg viewBox="0 0 140 40" className="w-full h-10 mt-4 relative z-10" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1FCB8C" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#1FCB8C" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,30 Q10,28 20,25 T40,20 T60,28 T80,15 T100,22 T120,10 T140,14 V40 H0 Z"
                  fill="url(#sparkFill)"
                />
                <path
                  d="M0,30 Q10,28 20,25 T40,20 T60,28 T80,15 T100,22 T120,10 T140,14"
                  fill="none"
                  stroke="#1FCB8C"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Card 2: SUCCESS RATE */}
            <div className="bg-[#141B2E] border border-slate-800 rounded-2xl p-6 shadow-xl group relative overflow-hidden">
              <div className="flex justify-between items-start relative z-10">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">SUCCESS RATE</span>
                <div className="w-9 h-9 rounded-xl bg-[#1FCB8C]/10 border border-[#1FCB8C]/20 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-[#1FCB8C]" />
                </div>
              </div>
              <div className="flex items-center gap-4 mt-4 relative z-10">
                <div>
                  <span className="font-mono text-4xl font-bold text-white tracking-tight">100%</span>
                  <p className="text-[11px] text-slate-400 mt-1">Zero order disputes</p>
                </div>
                {/* Circular progress ring */}
                <div className="relative w-14 h-14 flex-shrink-0 ml-auto">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="14.5" fill="none" stroke="#0B1120" strokeWidth="2.5" />
                    <circle
                      cx="18" cy="18" r="14.5" fill="none"
                      stroke="#1FCB8C" strokeWidth="2.5"
                      strokeDasharray="91.1" strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                  </svg>
                  <CheckCircle className="absolute inset-0 m-auto w-5 h-5 text-[#1FCB8C]" strokeWidth={2.5} />
                </div>
              </div>
            </div>

            {/* Card 3: ACTIVE LISTINGS */}
            <div className="bg-[#141B2E] border border-slate-800 rounded-2xl p-6 shadow-xl group relative overflow-hidden">
              <div className="flex justify-between items-start relative z-10">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">ACTIVE LISTINGS</span>
                <div className="w-9 h-9 rounded-xl bg-[#1FCB8C]/10 border border-[#1FCB8C]/20 flex items-center justify-center">
                  <List className="w-4 h-4 text-[#1FCB8C]" />
                </div>
              </div>
              <div className="flex items-baseline gap-2.5 mt-4 relative z-10">
                <span className="font-mono text-4xl font-bold text-white tracking-tight">5</span>
                <span className="text-[11px] text-slate-400">Updated today</span>
              </div>
              {/* 5-column bar chart */}
              <div className="flex items-end gap-2.5 mt-5 h-10 relative z-10">
                {[35, 50, 60, 75, 100].map((h, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-md transition-all ${
                      i === 4
                        ? 'bg-[#1FCB8C] shadow-[0_0_12px_rgba(31,203,140,0.3)]'
                        : i === 3
                        ? 'bg-[#1FCB8C]/40'
                        : 'bg-slate-700/50'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* ── 4. RECENT LISTINGS TABLE ── */}
          <div className="bg-[#141B2E] border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-white">Recent listings</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Manage and track your active ticket listings</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search events..."
                    className="bg-[#0B1120] border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs w-48 placeholder:text-slate-500 text-slate-200 focus:outline-none focus:border-[#1FCB8C]/50 transition-colors"
                  />
                </div>
                <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider text-left py-3 px-4">EVENT NAME</th>
                    <th className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider text-left py-3 px-4">PRICE</th>
                    <th className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider text-left py-3 px-4">STATUS</th>
                    <th className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider text-left py-3 px-4">DEMAND LEVEL</th>
                    <th className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider text-left py-3 px-4">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {LISTINGS.map((listing) => (
                    <tr key={listing.id} className="hover:bg-slate-800/30 transition-colors group/row">
                      {/* Event Name */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-700/60 flex-shrink-0 shadow-md">
                            <img src={listing.image} alt={listing.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-semibold text-white text-sm group-hover/row:text-[#1FCB8C] transition-colors">{listing.name}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{listing.date} • {listing.venue}</p>
                          </div>
                        </div>
                      </td>
                      {/* Price (SAR Monospace Gold) */}
                      <td className="py-4 px-4">
                        <span className={`font-mono font-bold text-sm ${listing.status === 'SOLD' ? 'text-slate-500 line-through' : 'text-[#F2A623]'}`}>
                          {listing.price} {listing.currency}
                        </span>
                      </td>
                      {/* Status */}
                      <td className="py-4 px-4">
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          listing.status === 'AVAILABLE'
                            ? 'bg-[#1FCB8C]/15 text-[#1FCB8C] border border-[#1FCB8C]/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {listing.status}
                        </span>
                      </td>
                      {/* Demand Level */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2.5">
                          <DemandBars level={listing.demandLevel} />
                          <span className="flex items-center gap-1 text-xs text-slate-300 font-medium">
                            {listing.demandLevel >= 4 && <Flame className="w-3 h-3 text-[#E24B4A]" />}
                            {listing.demandLabel}
                          </span>
                        </div>
                      </td>
                      {/* Actions */}
                      <td className="py-4 px-4">
                        <button className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1.5 hover:bg-slate-800/60 rounded-lg">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <span className="text-[11px] font-mono text-slate-400">Showing 3 of 5 active listings</span>
              <div className="flex items-center gap-2">
                <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0B1120] border border-slate-800 text-slate-500 hover:text-white hover:border-slate-700 transition-all cursor-pointer">
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#1FCB8C]/15 border border-[#1FCB8C]/30 text-[#1FCB8C] hover:bg-[#1FCB8C]/25 transition-all cursor-pointer">
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ── 5. FLOATING ACTION BUTTON ── */}
      <button
        onClick={onNavigateToSell}
        className="fixed bottom-8 right-8 z-50 bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold px-6 py-3.5 rounded-2xl shadow-[0_0_30px_rgba(31,203,140,0.35)] flex items-center gap-2.5 transition-all cursor-pointer active:scale-95 text-sm"
      >
        <PlusCircle className="w-5 h-5" />
        <span>List a ticket</span>
      </button>
    </div>
  );
}
