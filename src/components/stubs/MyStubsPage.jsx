import React, { useState } from 'react';
import GlobalHeader from '../common/GlobalHeader';
import { Calendar, MapPin } from 'lucide-react';

export default function MyStubsPage({
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToDetail
}) {
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'past'

  const activeStubs = [
    {
      id: 1,
      ticketCode: '#GT-88291',
      title: 'Eco-Vibe Music Festival',
      date: 'Sep 24, 2024 • 19:00',
      venue: 'The Solar Dome, Riyadh',
      price: '1,250 SAR',
      status: 'CONFIRMED',
      image: '/PHOTO-2026-07-26-01-36-12.jpg',
      primaryAction: 'Download Ticket',
      secondaryAction: 'View Details',
    },
    {
      id: 2,
      ticketCode: '#GT-91022',
      title: 'Future Cities Summit 2024',
      date: 'Oct 12, 2024 • 09:00',
      venue: 'Green Innovation Hub',
      price: '450 SAR',
      status: 'PENDING',
      image: '/PHOTO-2026-07-26-01-36-00.jpg',
      primaryAction: 'Contact Support',
      secondaryAction: 'View Order',
    },
  ];

  const pastStubs = [
    {
      id: 3,
      ticketCode: '#GT-77104',
      title: 'Riyadh Soundstorm 2023',
      date: 'Dec 14, 2023 • 18:00',
      venue: 'Banban, Riyadh',
      price: '550 SAR',
      status: 'COMPLETED',
      image: '/PHOTO-2026-07-26-01-36-12.jpg',
      primaryAction: 'Rate Experience',
      secondaryAction: 'View Receipt',
    },
  ];

  const displayedStubs = activeTab === 'active' ? activeStubs : pastStubs;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 font-sans flex flex-col justify-between selection:bg-[#10B981] selection:text-[#060e20]">
      {/* ── TOP NAVIGATION BAR ── */}
      <GlobalHeader
        activeTab="stubs"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToEvents}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
      />

      {/* ── MAIN CONTENT AREA ── */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">

        {/* Page Title */}
        <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-white tracking-tight">
          My Stubs
        </h1>

        {/* Tabs Row */}
        <div className="flex items-center gap-6 border-b border-slate-800/80 pb-0.5">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-2 font-bold text-sm flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'active'
                ? 'text-[#10B981] border-b-2 border-[#10B981]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Active</span>
            <span className="w-5 h-5 rounded-full bg-[#10B981] text-[#060e20] text-[10px] font-extrabold flex items-center justify-center">
              {activeStubs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('past')}
            className={`pb-2 font-medium text-sm cursor-pointer transition-all ${
              activeTab === 'past'
                ? 'text-[#10B981] border-b-2 border-[#10B981] font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Past</span>
          </button>
        </div>

        {/* Stubs List */}
        <div className="space-y-4 pt-2">
          {displayedStubs.map((stub) => (
            <div
              key={stub.id}
              className="bg-[#0E172F]/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-stretch justify-between gap-6 hover:border-slate-700/80 transition-colors"
            >
              {/* Left Image Thumbnail */}
              <div className="w-full md:w-56 h-36 rounded-xl overflow-hidden flex-shrink-0 border border-slate-800/60 shadow-md">
                <img
                  src={stub.image}
                  alt={stub.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Middle Information Section */}
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span
                    className={`font-mono text-xs font-bold ${
                      stub.status === 'PENDING' ? 'text-[#F2A623]' : 'text-[#10B981]'
                    }`}
                  >
                    {stub.ticketCode}
                  </span>
                  <h3 className="font-['Space_Grotesk'] text-xl font-bold text-white tracking-tight">
                    {stub.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-medium pt-0.5 flex-wrap">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{stub.date}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{stub.venue}</span>
                    </span>
                  </div>
                </div>

                {/* Price */}
                <div>
                  <span className="font-mono text-2xl font-black text-[#F2A623] tracking-tight">
                    {stub.price}
                  </span>
                </div>
              </div>

              {/* Right Side: Status Badge & Action Buttons */}
              <div className="flex flex-col justify-between items-end gap-4 shrink-0">
                {/* Top Badge */}
                <span
                  className={`text-[10px] font-mono font-bold tracking-wider px-3 py-1 rounded-full uppercase border ${
                    stub.status === 'CONFIRMED'
                      ? 'bg-[#10B981]/15 border-[#10B981]/30 text-[#10B981]'
                      : stub.status === 'PENDING'
                      ? 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#F59E0B]'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {stub.status}
                </span>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={onNavigateToDetail}
                    className="border border-slate-700 bg-transparent hover:bg-slate-800 text-slate-200 text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                  >
                    {stub.secondaryAction}
                  </button>

                  <button
                    onClick={onNavigateToDetail}
                    className={`text-xs font-extrabold px-6 py-2.5 rounded-xl transition-all cursor-pointer ${
                      stub.primaryAction === 'Download Ticket'
                        ? 'bg-[#10B981] hover:bg-[#059669] text-[#060e20] shadow-lg shadow-[#10B981]/25'
                        : 'bg-[#131E36] hover:bg-slate-800 border border-slate-700/60 text-slate-300'
                    }`}
                  >
                    {stub.primaryAction}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full bg-[#0B1120] border-t border-slate-800/80 px-4 sm:px-8 py-6 text-center text-slate-500 text-xs font-mono mt-12">
        © 2026 Green Ticket Hub. All rights reserved.
      </footer>
    </div>
  );
}
