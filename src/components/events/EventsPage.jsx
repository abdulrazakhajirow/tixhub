import React, { useState } from 'react';
import GlobalHeader from '../common/GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import {
  Search,
  ChevronDown,
  ArrowRight,
  MapPin,
  Calendar,
  Ticket,
  Globe,
  Sparkles,
  Leaf
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Events', icon: '🟢' },
  { id: 'concerts', label: 'Concerts', icon: '🎵' },
  { id: 'football', label: 'Football', icon: '⚽' },
  { id: 'motorsports', label: 'Motorsports', icon: '🏎️' },
  { id: 'theatre', label: 'Theatre & Arts', icon: '🎭' },
  { id: 'festivals', label: 'Festivals', icon: '🌴' },
];

const EVENTS_DATA = [
  {
    id: 1,
    title: 'Riyadh Soundstorm 2024',
    venue: 'Banban, Riyadh',
    date: 'Dec 12',
    type: 'Verified Hub',
    price: '450 SAR',
    badge: 'HIGH DEMAND',
    badgeStyle: 'bg-[#E24B4A] text-white',
    category: 'festivals',
    city: 'Riyadh',
    image: '/PHOTO-2026-07-26-01-36-12.jpg',
  },
  {
    id: 2,
    title: 'Al Nassr vs Al Hilal',
    venue: 'King Saud University Stadium',
    date: 'Jan 05',
    type: 'Final Release',
    price: '850 SAR',
    badge: 'SELLING FAST',
    badgeStyle: 'bg-[#E24B4A] text-white',
    category: 'football',
    city: 'Riyadh',
    image: '/PHOTO-2026-07-26-01-35-47.jpg',
  },
  {
    id: 3,
    title: 'Saudi Arabian Grand Prix 2025',
    venue: 'Jeddah Corniche Circuit',
    date: 'Apr 18',
    type: '3-Day Pass',
    price: '1,200 SAR',
    badge: 'VERIFIED',
    badgeStyle: 'bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 text-[#1FCB8C]',
    category: 'motorsports',
    city: 'Jeddah',
    image: '/PHOTO-2026-07-26-01-36-00.jpg',
  },
  {
    id: 4,
    title: 'Winter at Tantora Festival',
    venue: 'Maraya Hall, AlUla',
    date: 'Feb 10',
    type: 'VIP Experience',
    price: '650 SAR',
    badge: 'LIMITED SEATS',
    badgeStyle: 'bg-[#F59E0B] text-slate-950 font-extrabold',
    category: 'festivals',
    city: 'AlUla',
    image: '/venue-map.jpg',
  },
  {
    id: 5,
    title: 'Diriyah E-Prix 2025',
    venue: 'Diriyah Circuit, Riyadh',
    date: 'Feb 14',
    type: 'Carbon Neutral',
    price: '380 SAR',
    badge: 'AVAILABLE',
    badgeStyle: 'bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 text-[#1FCB8C]',
    category: 'motorsports',
    city: 'Diriyah',
    image: '/PHOTO-2026-07-26-01-36-00.jpg',
  },
  {
    id: 6,
    title: 'Phantom of the Opera Jeddah',
    venue: 'Red Sea Theatre, Jeddah',
    date: 'Rec 18',
    type: 'Standard Seating',
    price: '520 SAR',
    badge: 'AVAILABLE',
    badgeStyle: 'bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 text-[#1FCB8C]',
    category: 'theatre',
    city: 'Jeddah',
    image: '/PHOTO-2026-07-26-01-36-12.jpg',
  },
];

export default function EventsPage({
  onNavigateToMarketplace,
  onNavigateToDetail,
  onNavigateToSell,
  onNavigateToAuth
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedDateFilter, setSelectedDateFilter] = useState('All Dates');
  const [selectedSort, setSelectedSort] = useState('Relevant');
  const [searchVenue, setSearchVenue] = useState('');

  const filteredEvents = EVENTS_DATA.filter((event) => {
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
    const matchesCity = selectedCity === 'All Cities' || event.city === selectedCity;
    const matchesSearch =
      searchVenue === '' ||
      event.title.toLowerCase().includes(searchVenue.toLowerCase()) ||
      event.venue.toLowerCase().includes(searchVenue.toLowerCase());
    return matchesCategory && matchesCity && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 font-sans flex flex-col justify-between selection:bg-[#1FCB8C] selection:text-[#0B1120]">

      {/* ── SECTION A: GLOBAL NAVIGATION BAR ── */}
      <GlobalHeader
        activeTab="events"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={() => {}}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
      />

      {/* ── MAIN CONTENT AREA ── */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-8 lg:px-12 py-10 space-y-12 flex-1">

        {/* ── SECTION B: HERO BANNER & CATEGORY PILLS ── */}
        <div className="text-center space-y-6 max-w-4xl mx-auto pt-4">
          <h1 className="font-['Space_Grotesk'] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
            Explore Live <span className="text-[#1FCB8C] italic">Events</span> in Saudi Arabia
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Secure verified tickets for the Kingdom's most exclusive festivals, sports matches, and world-class performances.
          </p>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#1FCB8C] text-[#0B1120] shadow-lg shadow-[#1FCB8C]/25 scale-105'
                      : 'bg-[#141B2E] text-slate-300 border border-slate-800 hover:border-[#1FCB8C]/50 hover:text-white'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── SECTION C: GLASSMORPHIC STICKY FILTER BAR ── */}
        <div className="bg-[#141B2E]/90 backdrop-blur-xl border border-slate-800 rounded-2xl p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-xl">
          {/* City Selector */}
          <div className="relative">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full appearance-none bg-[#0B1120] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#1FCB8C] cursor-pointer"
            >
              <option value="All Cities">All Cities</option>
              <option value="Riyadh">Riyadh</option>
              <option value="Jeddah">Jeddah</option>
              <option value="AlUla">AlUla</option>
              <option value="Diriyah">Diriyah</option>
            </select>
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>

          {/* Date Range Filter */}
          <div className="relative">
            <select
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="w-full appearance-none bg-[#0B1120] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#1FCB8C] cursor-pointer"
            >
              <option value="All Dates">All Dates</option>
              <option value="This Weekend">This Weekend</option>
              <option value="Next 30 Days">Next 30 Days</option>
            </select>
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>

          {/* Sort By */}
          <div className="relative">
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="w-full appearance-none bg-[#0B1120] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#1FCB8C] cursor-pointer"
            >
              <option value="Relevant">Sort by: Relevant</option>
              <option value="LowToHigh">Price: Low to High</option>
              <option value="HighToLow">Price: High to Low</option>
            </select>
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>

          {/* Search Venue / Event */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search venue..."
              value={searchVenue}
              onChange={(e) => setSearchVenue(e.target.value)}
              className="w-full bg-[#0B1120] border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-[#1FCB8C]"
            />
          </div>
        </div>

        {/* ── SECTION D: FEATURE SPOTLIGHT BANNER ("Riyadh Soundstorm 2024") ── */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-[#141B2E] shadow-2xl min-h-[360px] flex items-end p-6 sm:p-10">
          {/* Background Image */}
          <img
            src="/PHOTO-2026-07-26-01-36-12.jpg"
            alt="Riyadh Soundstorm 2024 Spotlight"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120]/90 via-[#0B1120]/50 to-transparent" />

          {/* Watermark brand text */}
          <div className="absolute top-6 left-6 text-[11px] font-mono tracking-[0.25em] text-white/30 uppercase font-bold">
            GREEN TICKET • EVENTS (SAUDI ARABIA)
          </div>

          {/* Content */}
          <div className="relative z-10 space-y-5 max-w-2xl">
            {/* Badges */}
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-[#E24B4A] text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                SELLING FAST
              </span>
              <span className="px-3 py-1 rounded-full bg-[#1FCB8C]/20 border border-[#1FCB8C]/40 text-[#1FCB8C] text-[10px] font-bold uppercase tracking-wider">
                🛡️ Verified
              </span>
            </div>

            <h2 className="font-['Space_Grotesk'] text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Riyadh Soundstorm 2024
            </h2>

            {/* Event Metadata Grid */}
            <div className="grid grid-cols-3 gap-6 text-xs font-mono pt-1">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">DATE</span>
                <span className="font-bold text-white text-sm">12 - 14 DEC</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">VENUE</span>
                <span className="font-bold text-white text-sm">Banban, Riyadh</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">TICKETS LEFT</span>
                <span className="font-bold text-[#1FCB8C] text-sm">142</span>
              </div>
            </div>

            {/* Price & CTA Row */}
            <div className="flex items-center gap-6 pt-3">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">STARTING FROM</span>
                <span className="font-mono text-3xl font-extrabold text-[#F2A623]">
                  450 SAR
                </span>
              </div>
              <button
                onClick={onNavigateToDetail}
                className="px-6 py-3 rounded-xl bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold text-sm shadow-lg shadow-[#1FCB8C]/25 transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <span>View Tickets</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Floating ticket icon tag */}
          <div className="hidden lg:flex absolute bottom-8 right-8 w-12 h-12 rounded-full bg-[#1FCB8C] items-center justify-center text-[#0B1120] shadow-lg shadow-[#1FCB8C]/30">
            <Ticket className="w-6 h-6" />
          </div>
        </div>

        {/* ── SECTION E: "TRENDING IN RIYADH" GRID ── */}
        <div className="space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Trending in Riyadh
              </h2>
              <p className="text-xs text-slate-400 mt-1">The most anticipated upcoming events in the capital.</p>
            </div>
            <a href="#all" className="text-xs font-bold text-[#1FCB8C] hover:text-[#1bb87e] transition-colors flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* 6-Card Responsive Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                onClick={onNavigateToDetail}
                className="bg-[#141B2E] border border-slate-800 rounded-2xl overflow-hidden shadow-lg hover:border-[#1FCB8C]/60 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
              >
                {/* Thumbnail Header */}
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141B2E] via-transparent to-transparent" />
                  {/* Top-Left Badge */}
                  <span className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${event.badgeStyle}`}>
                    {event.badge}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-['Space_Grotesk'] text-base font-bold text-white group-hover:text-[#1FCB8C] transition-colors leading-snug">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-[#1FCB8C] shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#1FCB8C]" />
                        {event.date}
                      </span>
                      <span>•</span>
                      <span>{event.type}</span>
                    </div>
                  </div>

                  {/* SECTION F: Perforated Ticket Card Stub Divider */}
                  <div className="relative my-2">
                    <div className="border-t border-dashed border-slate-700/80 w-full" />
                    <div className="absolute -left-7 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#0B1120] rounded-full border-r border-slate-800" />
                    <div className="absolute -right-7 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#0B1120] rounded-full border-l border-slate-800" />
                  </div>

                  {/* Card Footer */}
                  <div className="flex justify-between items-center pt-1">
                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 block font-bold">FROM</span>
                      <span className="font-mono text-lg font-bold text-[#F2A623]">
                        {event.price}
                      </span>
                    </div>
                    <button className="bg-[#141B2E] border border-slate-700 hover:border-[#1FCB8C] text-slate-200 hover:text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer">
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Show More Button */}
          <div className="text-center pt-4">
            <button className="bg-[#141B2E] border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-bold px-6 py-2.5 rounded-xl cursor-pointer transition-colors inline-flex items-center gap-2">
              <span>Show More Events</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── SECTION G: ECO IMPACT CALLOUT BANNER ── */}
        <div className="bg-gradient-to-r from-[#141B2E] via-[#0F1E28] to-[#141B2E] border border-[#1FCB8C]/30 rounded-3xl p-8 lg:p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          <div className="space-y-3 max-w-xl">
            <h3 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Ticketing with a Conscience
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Every ticket resold on Green Ticket saves approximately <span className="text-[#1FCB8C] font-bold">2.4 kg</span> of paper and carbon emissions. We partner with local organizers to ensure that entertainment in the Kingdom grows sustainably.
            </p>
          </div>

          {/* Stat Counter Badges */}
          <div className="flex items-center gap-8 flex-shrink-0">
            <div className="text-center">
              <span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-black text-[#1FCB8C] block">
                12M+
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
                KG CARBON SAVED
              </span>
            </div>
            <div className="text-center">
              <span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-black text-[#1FCB8C] block">
                45k
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
                TREES PLANTED
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* ── SECTION H: GLOBAL FOOTER ── */}
      <footer className="w-full bg-[#0B1120] border-t border-slate-800/80 px-4 sm:px-8 lg:px-12 py-12 text-xs mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-slate-400 leading-relaxed">
              Reliably energetic ticketing for the Kingdom of Saudi Arabia. Your portal to verified live entertainment.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button className="w-8 h-8 rounded-full bg-[#141B2E] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-[#1FCB8C] transition-colors">
                <Globe className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 rounded-full bg-[#141B2E] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-[#1FCB8C] transition-colors">
                <Sparkles className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 rounded-full bg-[#141B2E] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-[#1FCB8C] transition-colors">
                <Leaf className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h5 className="font-mono uppercase tracking-wider text-[#1FCB8C] font-bold">QUICK LINKS</h5>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#terms" className="hover:text-white transition-colors">Terms of service</a></li>
              <li><a href="#privacy" className="hover:text-white transition-colors">Privacy policy</a></li>
              <li><a href="#guarantee" className="hover:text-white transition-colors">Buyer guarantee</a></li>
            </ul>
          </div>

          {/* Col 3: Ecosystem */}
          <div className="space-y-3">
            <h5 className="font-mono uppercase tracking-wider text-[#1FCB8C] font-bold">ECOSYSTEM</h5>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#seller" className="hover:text-white transition-colors">Seller hub</a></li>
              <li><a href="#help" className="hover:text-white transition-colors">Help center</a></li>
              <li><a href="#eco" className="hover:text-white transition-colors">Eco impact</a></li>
            </ul>
          </div>

          {/* Col 4: Stay Updated */}
          <div className="space-y-3">
            <h5 className="font-mono uppercase tracking-wider text-[#1FCB8C] font-bold">STAY UPDATED</h5>
            <p className="text-slate-400">Subscribe for event alerts and exclusive pre-sale access.</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <input
                type="email"
                placeholder="Email address"
                className="w-full px-3 py-2 bg-[#141B2E] border border-slate-800 rounded-xl text-white text-xs outline-none focus:border-[#1FCB8C]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-800/80 mt-10 pt-6 text-center text-slate-500 text-[11px] font-mono">
          © 2026 GREEN TICKET. RELIABLY ENERGETIC TICKETING.
        </div>
      </footer>
    </div>
  );
}
