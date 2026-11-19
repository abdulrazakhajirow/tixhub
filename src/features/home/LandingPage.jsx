import React, { useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import BrandLogo from '../auth/BrandLogo';

import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  ChevronRight,
  Gauge,
  LockKeyhole,
  MapPinned,
  Menu,
  Search,
  ShieldCheck,
  Ticket,
  UserRoundCheck,
  WalletCards,
  X
} from 'lucide-react';

const supporterImage = '/homepage/supporters';
const tunnelImage = '/homepage/tunnel';
const sellCrowdImage = '/homepage/sell-concert-crowd.png';
const mixedHeroImage = '/event-imagery/mixed-event-hero.png';
const eventImages = {
  footballTop: '/event-imagery/football-riyadh-falcons-jeddah.webp',
  concertTop: '/event-imagery/concert-sound-valley-dubai.webp',
  festivalTop: '/event-imagery/festival-banban-night-al-ain.webp',
  footballMosaic: '/event-imagery/football-mosaic-oman-stadium.webp',
  concertMosaic: '/event-imagery/concert-mosaic-wide-stage.webp',
  festivalMosaic: '/event-imagery/festival-mosaic-wind-tower-lights.webp'
};

const matches = [
  {
    competition: 'Sports · Football',
    fixture: 'Riyadh Falcons vs Jeddah Waves',
    date: 'Friday, 21 Nov 2026 - 20:30',
    stadium: 'Kingdom Arena, Riyadh',
    price: 'SAR 540',
    listings: '128 listings',
    demand: 'High demand',
    colors: 'from-[#153d36] via-[#0d8b61] to-[#10212d]',
    symbol: 'RF',
    topImage: eventImages.footballTop,
    topAlt: 'Football pitch surrounded by traditional architecture in Jeddah',
    topPosition: 'center 55%',
    posterImage: '/homepage/stadium-hero.webp',
    posterAlt: 'Floodlit football stadium at night with supporters around the pitch',
    posterPosition: 'center',
    mosaicImage: eventImages.footballMosaic,
    mosaicAlt: 'Aerial view of a football stadium surrounded by mountains in Oman',
    mosaicPosition: 'center'
  },
  {
    competition: 'Concerts · Arena concert',
    fixture: 'Sound Valley Live: Raneem',
    date: 'Saturday, 06 Dec 2026 - 21:00',
    stadium: 'Riyadh Arena, Riyadh',
    price: 'SAR 390',
    listings: '74 listings',
    demand: 'Rising',
    colors: 'from-[#3d2314] via-[#b9712b] to-[#101313]',
    symbol: 'DL',
    topImage: eventImages.concertTop,
    topAlt: 'Audience silhouettes beneath blue concert lighting in Dubai',
    topPosition: 'center 45%',
    mosaicImage: eventImages.concertMosaic,
    mosaicAlt: 'Large outdoor concert crowd facing a wide illuminated stage',
    mosaicPosition: 'center'
  },
  {
    competition: 'Festivals · Outdoor festival',
    fixture: 'Banban Night Festival',
    date: 'Thursday, 18 Dec 2026 - 19:45',
    stadium: 'Banban Festival Grounds, Riyadh',
    price: 'SAR 505',
    listings: '96 listings',
    demand: 'Limited',
    colors: 'from-[#10193d] via-[#255f8f] to-[#4d1822]',
    symbol: 'CU',
    topImage: eventImages.festivalTop,
    topAlt: 'Illuminated geodesic dome at an outdoor nighttime event in Al Ain',
    topPosition: 'center',
    mosaicImage: eventImages.festivalMosaic,
    mosaicAlt: 'Traditional Gulf wind-tower architecture beneath evening string lights',
    mosaicPosition: 'center'
  }
];

const buySteps = [
  { title: 'Choose event', text: 'Start with a live event, date and venue that match your plans.', phase: 'match', icon: Search },
  { title: 'Compare tickets', text: 'Review area, section, row and seat details before choosing.', phase: 'seat', icon: MapPinned },
  { title: 'Verify listing', text: 'Confirm the ticket is real and protected before you pay.', phase: 'verified', icon: BadgeCheck },
  { title: 'Pay securely', text: 'Complete the purchase through a secure transaction flow.', phase: 'paid', icon: LockKeyhole },
  { title: 'Attend the event', text: 'Your ticket changes into an entry-ready pass for the live event.', phase: 'entry', icon: Ticket }
];

const sellSteps = [
  { title: 'Select event', text: 'Enter the event your ticket belongs to.', phase: 'match', icon: CalendarDays },
  { title: 'Add ticket', text: 'Enter the seat, order reference and transfer method.', phase: 'seat', icon: Ticket },
  { title: 'Verify ownership', text: 'Confirm the pass belongs to you before it goes live.', phase: 'verified', icon: ShieldCheck },
  { title: 'Set fair price', text: 'Use demand and fair-range guidance to price confidently.', phase: 'price', icon: Banknote },
  { title: 'Submit listing', text: 'Release the ticket to verified buyers looking for the event.', phase: 'seller', icon: ArrowRight }
];

function ResponsiveImage({ name, alt, className = '', eager = false }) {
  return (
    <picture>
      <source srcSet={`${name}.avif`} type="image/avif" />
      <source srcSet={`${name}.webp`} type="image/webp" />
      <img
        src={`${name}.jpg`}
        alt={alt}
        className={className}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : 'auto'}
      />
    </picture>
  );
}

function Header({ onNavigateToLanding, onNavigateToMarketplace, onNavigateToSell, onSearchSubmit, onNavigateToPath, onNavigateToStubs, onNavigateToSettings, onNavigateToLogin, user }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const goPath = (path) => {
    setIsMenuOpen(false);
    if (onNavigateToPath) onNavigateToPath(path);
    else { window.history.pushState({}, '', path); window.dispatchEvent(new PopStateEvent('popstate')); }
  };
  const menuItems = [
    { label: 'Find events', action: () => { setIsMenuOpen(false); onNavigateToMarketplace?.(); } },
    { label: 'Sell a ticket', action: () => { setIsMenuOpen(false); onNavigateToSell?.(); } },
    { label: 'Top Sellers', action: () => goPath('/sellers') },
    { label: 'My Tickets', action: () => { setIsMenuOpen(false); onNavigateToStubs ? onNavigateToStubs() : goPath('/stubs'); } },
    user?.isLoggedIn
      ? { label: 'Account settings', action: () => { setIsMenuOpen(false); onNavigateToSettings ? onNavigateToSettings() : goPath('/settings'); } }
      : { label: 'Log in / Register', action: () => { setIsMenuOpen(false); onNavigateToLogin ? onNavigateToLogin() : goPath('/login'); } },
    { label: 'Give feedback', action: () => goPath('/feedback') },
  ];
  const submitSearch = (event) => {
    event.preventDefault();
    onSearchSubmit?.(searchQuery);
    setIsMobileSearchOpen(false);
  };
  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-5 py-5 text-[#F4F3EE] sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
        <button onClick={onNavigateToLanding || onNavigateToMarketplace} className="flex items-center gap-3 text-left" aria-label="Go to TixHub homepage">
          <BrandLogo />
        </button>


        <nav className="hidden items-center gap-8 text-xs font-bold uppercase tracking-[0.18em] text-[#F4F3EE]/70 md:flex">
          <a href="#trust" className="hover:text-[#F4F3EE]">Trust</a>
          <a href="#matches" className="hover:text-[#F4F3EE]">Events</a>
          <a href="#matchday" className="hover:text-[#F4F3EE]">Buy or sell</a>
        </nav>

        <form
          role="search"
          className="hidden items-center sm:flex"
          onSubmit={submitSearch}
        >
          <label htmlFor="home-global-search" className="sr-only">Search events</label>
          <input
            id="home-global-search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search events"
            className="h-10 w-36 rounded-l-full border border-[#F4F3EE]/14 bg-[#050606]/55 px-4 text-xs font-bold text-[#F4F3EE] placeholder:text-[#F4F3EE]/48 outline-none focus:border-[#68E6A0] lg:w-48"
          />
          <button
            type="submit"
            className="flex h-10 w-10 items-center justify-center rounded-r-full border border-l-0 border-[#F4F3EE]/14 bg-[#050606]/55 text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
            aria-label="Search events"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => { setIsMobileSearchOpen((current) => !current); setIsMenuOpen(false); }}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F3EE]/14 text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] sm:hidden"
            aria-label="Open search"
            aria-expanded={isMobileSearchOpen}
          >
            <Search className="h-4 w-4" />
          </button>
          <button onClick={onNavigateToSell} className="hidden rounded-full border border-[#F4F3EE]/18 px-5 py-2.5 text-xs font-black uppercase tracking-[0.14em] text-[#F4F3EE] hover:border-[#68E6A0] sm:block">Sell</button>
          <button onClick={onNavigateToMarketplace} className="rounded-full bg-[#68E6A0] px-5 py-2.5 text-xs font-black uppercase tracking-[0.14em] text-[#050606]">Find</button>
          <button type="button" onClick={() => { setIsMenuOpen((current) => !current); setIsMobileSearchOpen(false); }} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F3EE]/14 text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] md:hidden" aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen}>{isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {isMenuOpen && (
        <nav aria-label="Main menu" className="mx-auto mt-3 grid max-w-[1440px] gap-1 rounded-2xl border border-[#F4F3EE]/14 bg-[#050606]/95 p-2 backdrop-blur md:hidden">
          {menuItems.map((item) => (
            <button key={item.label} type="button" onClick={item.action} className="min-h-12 rounded-xl px-4 text-left text-sm font-bold text-[#F4F3EE] hover:bg-[#F4F3EE]/8 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
              {item.label}
            </button>
          ))}
        </nav>
      )}
      {isMobileSearchOpen && (
        <form
          role="search"
          onSubmit={submitSearch}
          className="mx-auto mt-3 flex max-w-[1440px] rounded-2xl border border-[#F4F3EE]/14 bg-[#050606]/90 p-2 backdrop-blur sm:hidden"
        >
          <label htmlFor="home-global-search-mobile" className="sr-only">Search events</label>
          <input
            id="home-global-search-mobile"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search events"
            className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm font-bold text-[#F4F3EE] outline-none placeholder:text-[#F4F3EE]/48"
          />
          <button type="submit" className="min-h-11 rounded-xl bg-[#68E6A0] px-4 text-xs font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            Search
          </button>
        </form>
      )}
    </header>
  );
}

function DecorativeQr({ rejected = false }) {
  const filled = [0, 1, 2, 4, 6, 8, 10, 11, 13, 16, 18, 20, 22, 23, 24, 26, 29, 31, 33, 35];

  return (
    <div className={`relative grid h-[74px] w-[74px] grid-cols-6 gap-1 border p-2 ${rejected ? 'border-[#E87064]/55 bg-[#E87064]/10' : 'border-[#F4F3EE]/18 bg-[#050606]/35'}`} aria-hidden="true">
      {Array.from({ length: 36 }).map((_, index) => (
        <span key={index} className={`${filled.includes(index) ? rejected ? 'bg-[#E87064]' : 'bg-[#F4F3EE]/82' : 'bg-transparent'}`} />
      ))}
      {rejected && (
        <span className="absolute inset-0 flex items-center justify-center bg-[#050606]/52">
          <X className="h-9 w-9 text-[#E87064]" />
        </span>
      )}
    </div>
  );
}

function SecurityLines() {
  return (
    <div className="absolute inset-0 opacity-[0.08] [background-image:repeating-linear-gradient(115deg,#F4F3EE_0_1px,transparent_1px_9px)]" aria-hidden="true" />
  );
}

function PremiumMatchTicket({ phase = 'default', compact = false, className = '' }) {
  const reduceMotion = useReducedMotion();
  const state = normalizeTicketState(phase);
  const duplicate = state === 'duplicate';
  const seller = state === 'seller';
  const ticketWidth = compact ? 'max-w-[420px]' : 'max-w-[520px]';

  return (
    <div className={`relative mx-auto w-full min-w-0 ${ticketWidth} ${className}`}>
      {duplicate && (
        <motion.div
          initial={reduceMotion ? false : { x: 0, y: 0, rotate: 0 }}
          animate={reduceMotion ? {} : { x: 22, y: 20, rotate: 3 }}
          className="absolute inset-0 z-0 opacity-70"
        >
          <PremiumMatchTicket phase="rejected" compact={compact} />
        </motion.div>
      )}

      <motion.div
        animate={{ rotateY: seller ? 180 : 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 aspect-[1.73/1] min-h-[226px] w-full [transform-style:preserve-3d] sm:min-h-[270px]"
      >
        <div className="absolute inset-0 overflow-hidden rounded-[14px] border border-[#F4F3EE]/16 bg-[#070908] text-[#F4F3EE] shadow-[0_30px_70px_rgba(0,0,0,0.46)] [backface-visibility:hidden]">
          <PremiumTicketFront state={state} compact={compact} />
        </div>
        <div className="absolute inset-0 overflow-hidden rounded-[14px] border border-[#68E6A0]/35 bg-[#080b09] text-[#F4F3EE] shadow-[0_30px_70px_rgba(0,0,0,0.46)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <PremiumTicketBack compact={compact} />
        </div>
      </motion.div>
    </div>
  );
}

function normalizeTicketState(phase) {
  if (phase === 'front' || phase === 'default' || phase === 'match' || phase === 'seat') return 'default';
  if (phase === 'price' || phase === 'pricing') return 'pricing';
  if (phase === 'entry' || phase === 'entryReady') return 'entryReady';
  if (phase === 'paid') return 'verified';
  if (phase === 'duplicate' || phase === 'rejected' || phase === 'verified' || phase === 'seller') return phase;
  return 'default';
}

function PremiumTicketFront({ state, compact }) {
  const verified = ['duplicate', 'verified', 'pricing', 'seller', 'entryReady'].includes(state);
  const rejected = state === 'rejected';
  const pricing = state === 'pricing';
  const entryReady = state === 'entryReady';

  return (
    <div className="relative grid h-full grid-cols-[minmax(0,1fr)_24%]">
      <div className="absolute inset-0 bg-[#070908]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(244,243,238,0.18),transparent_28%),linear-gradient(135deg,rgba(20,61,54,0.95),rgba(5,6,6,0.82)_42%,rgba(5,6,6,1))]" />
      <SecurityLines />
      <div className="absolute inset-x-8 top-0 h-20 bg-[radial-gradient(ellipse_at_50%_0%,rgba(244,243,238,0.34),transparent_58%)]" />
      <div className="absolute bottom-5 left-7 right-[28%] h-20 rounded-[50%] border border-[#F4F3EE]/10" />
      <div className="absolute bottom-9 left-7 right-[31%] border-t border-[#F4F3EE]/10" />
      <div className={`absolute left-0 top-0 h-full w-1.5 ${verified || entryReady ? 'bg-[#68E6A0]' : rejected ? 'bg-[#E87064]' : 'bg-[#F4F3EE]/24'}`} />

      <main className={`relative flex min-w-0 flex-col justify-between ${compact ? 'p-4' : 'p-5 sm:p-6'}`}>
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#68E6A0]">TixHub</p>
              <p className="mt-2 text-[9px] font-black uppercase tracking-[0.18em] text-[#A4AAA6]">Featured Event</p>
            </div>
            <StatusPill state={state} />
          </div>

          <div className="mt-5">
            <h3 className={`font-['Space_Grotesk'] font-black uppercase leading-[0.86] tracking-tight ${compact ? 'text-2xl sm:text-[2rem]' : 'text-[2rem] sm:text-[2.75rem]'}`}>
              Riyadh Falcons
              <span className="block text-[#A4AAA6]">vs</span>
              <span className="block">Jeddah Waves</span>
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black text-[#F4F3EE] sm:text-base">Saturday, 24 October - 20:30</p>
            <p className="mt-1 text-xs font-bold text-[#A4AAA6] sm:text-sm">Kingdom Arena, Riyadh</p>
            <p className="mt-3 font-mono text-[10px] font-black uppercase tracking-[0.15em] text-[#A4AAA6]">Order TXH-CONF-8849</p>
          </div>
          <div className="text-right">
            {pricing && <p className="mb-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#F2B766]">Fair range SAR 505-580</p>}
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Price</p>
            <p className="text-xl font-black text-[#F2B766] sm:text-2xl">SAR 540</p>
          </div>
        </div>
      </main>

      <aside className="relative border-l border-dashed border-[#F4F3EE]/24 bg-[#050606]/66">
        <div className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-[#050606]" />
        <div className="absolute -bottom-4 -left-4 h-8 w-8 rounded-full bg-[#050606]" />
        <div className={`absolute inset-y-0 left-0 w-1 ${entryReady ? 'bg-[#68E6A0]' : 'bg-[#F4F3EE]/12'}`} />
        <div className={`flex h-full flex-col justify-between ${compact ? 'p-3' : 'p-4'}`}>
          <div>
            <p className={`mb-3 text-center text-[10px] font-black uppercase tracking-[0.16em] ${entryReady ? 'text-[#68E6A0]' : 'text-[#A4AAA6]'}`}>
              {entryReady ? 'Entry Ready' : 'Seat Stub'}
            </p>
            <SeatLine label="Gate" value="A4" active={entryReady} />
            <SeatLine label="Stand" value="North" />
            <SeatLine label="Section" value="112" />
            <SeatLine label="Row" value="G" />
            <SeatLine label="Seat" value="18" emphasized />
          </div>
          <div className="mx-auto">
            <DecorativeQr rejected={rejected} />
          </div>
        </div>
      </aside>

      {rejected && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#050606]/38">
          <div className="rotate-[-8deg] border-2 border-[#E87064] px-5 py-2 text-2xl font-black uppercase tracking-[0.18em] text-[#E87064]">Rejected</div>
        </div>
      )}
    </div>
  );
}

function PremiumTicketBack({ compact }) {
  return (
    <div className={`relative h-full p-5 ${compact ? 'sm:p-5' : 'sm:p-6'}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(104,230,160,0.16),transparent_30%),linear-gradient(135deg,#101313,#050606)]" />
      <SecurityLines />
      <div className="relative grid h-full grid-cols-[0.9fr_1.1fr] gap-5">
        <div className="flex flex-col justify-between border-r border-dashed border-[#F4F3EE]/18 pr-5">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#68E6A0]">Seller side</p>
            <div className="mt-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#68E6A0]/45 bg-[#143D36] font-['Space_Grotesk'] text-2xl font-black">AK</div>
            <h3 className="mt-4 font-['Space_Grotesk'] text-3xl font-black leading-none">Trust Score 92/100</h3>
          </div>
          <p className="text-xs font-bold leading-5 text-[#A4AAA6]">Identity Verified<br />Member since 2024</p>
        </div>

        <div className="flex flex-col justify-between">
          <div className="grid grid-cols-2 gap-3">
            <BackFact label="Transfers" value="48" />
            <BackFact label="Secure" value="Transfer" />
            <BackFact label="Protection" value="Active" verified />
            <BackFact label="Fair range" value="505-580" amber />
          </div>
          <div className="border-t border-[#F4F3EE]/12 pt-4">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Listed price</p>
            <p className="text-3xl font-black text-[#F2B766]">SAR 540</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-black text-[#68E6A0]"><BadgeCheck className="h-4 w-4" />Buyer Protection Active</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ state }) {
  if (state === 'rejected') {
    return <span className="shrink-0 border border-[#E87064]/45 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-[#E87064]">Rejected</span>;
  }
  if (state === 'entryReady') {
    return <span className="shrink-0 bg-[#68E6A0] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-[#050606]">Entry Ready</span>;
  }
  if (state === 'verified' || state === 'pricing') {
    return <span className="shrink-0 border border-[#68E6A0]/45 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-[#68E6A0]">Verified Listing</span>;
  }
  return <span className="shrink-0 border border-[#F4F3EE]/16 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Event Pass</span>;
}

function SeatLine({ label, value, active = false, emphasized = false }) {
  return (
    <div className="mb-2">
      <p className="text-[8px] font-black uppercase tracking-[0.13em] text-[#A4AAA6]">{label}</p>
      <p className={`font-['Space_Grotesk'] font-black uppercase leading-none ${emphasized ? 'text-2xl' : 'text-lg'} ${active || emphasized ? 'text-[#68E6A0]' : 'text-[#F4F3EE]'}`}>{value}</p>
    </div>
  );
}

function BackFact({ label, value, verified = false, amber = false }) {
  return (
    <div>
      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">{label}</p>
      <p className={`mt-1 text-lg font-black ${verified ? 'text-[#68E6A0]' : amber ? 'text-[#F2B766]' : 'text-[#F4F3EE]'}`}>{value}</p>
    </div>
  );
}

function TrustSequence() {
  return (
    <section id="trust" className="bg-[#050606] px-5 py-20 sm:px-8 lg:px-12 lg:py-10">
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:min-h-[680px] lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="max-w-2xl">
          <p className="mb-5 text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">Trust checks</p>
          <h2 className="font-['Space_Grotesk'] text-5xl font-black leading-[0.9] tracking-tight text-[#F4F3EE] sm:text-7xl">
            KNOW YOUR SEAT.<br />CAN THE SELLER BE TRUSTED?<br />BEFORE YOU PAY THE PRICE.
          </h2>
          <p className="mt-7 text-lg font-semibold leading-8 text-[#A4AAA6]">
            TixHub keeps the buyer focused on the practical checks that matter in a resale marketplace: ticket evidence, seller status, seat details and fair-price guidance.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[18px] border border-[#F4F3EE]/12 bg-[#101313] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:p-7">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(104,230,160,0.14),transparent_34%),linear-gradient(135deg,rgba(20,61,54,0.55),rgba(5,6,6,0.96))]" />
          <div className="relative grid gap-5 lg:grid-cols-[1fr_0.8fr]">
            <div className="rounded-[14px] border border-[#F4F3EE]/12 bg-[#050606]/72 p-5">
              <div className="mb-5 flex items-center justify-between gap-4">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">Trust check</p>
                <span className="rounded-full border border-[#68E6A0]/35 px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#68E6A0]">Ready to review</span>
              </div>
              <div className="space-y-3">
                <TrustCheck icon={BadgeCheck} label="Ticket authenticity status" value="Evidence received" />
                <TrustCheck icon={UserRoundCheck} label="Seller status" value="Identity check complete" />
                <TrustCheck icon={MapPinned} label="Seat/location confirmation" value="North Stand - Section N2" />
                <TrustCheck icon={Gauge} label="Fair-price indicator" value="Within SAR 505-580 range" amber />
              </div>
            </div>
            <div className="grid gap-4 rounded-[14px] border border-[#68E6A0]/18 bg-[#143D36]/35 p-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#A4AAA6]">Selected listing</p>
                <p className="mt-2 font-['Space_Grotesk'] text-3xl font-black leading-none text-[#F4F3EE]">Section N2</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <BackFact label="Row" value="C" />
                <BackFact label="Seats" value="11-12" />
                <BackFact label="Seller" value="92/100" verified />
                <BackFact label="Total" value="SAR 572" amber />
              </div>
              <div className="mt-auto rounded-xl bg-[#68E6A0] px-4 py-3 text-center text-sm font-black text-[#050606]">Buyer can continue after checks</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustCheck({ icon: Icon, label, value, amber = false }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#F4F3EE]/10 bg-[#101313]/70 p-3">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${amber ? 'bg-[#F2B766]/16 text-[#F2B766]' : 'bg-[#68E6A0]/14 text-[#68E6A0]'}`}><Icon className="h-5 w-5" /></span>
      <span className="min-w-0">
        <span className="block text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">{label}</span>
        <span className="mt-1 block text-sm font-black text-[#F4F3EE]">{value}</span>
      </span>
    </div>
  );
}

function MatchPoster({ match, featured = false, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative block w-full overflow-hidden rounded-[18px] bg-[#101313] text-left shadow-[0_18px_50px_rgba(0,0,0,0.24)] transition-transform duration-300 ease-out hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#143D36] ${featured ? 'min-h-[620px] sm:min-h-[680px]' : 'min-h-[300px] sm:min-h-[328px]'}`}
      aria-label={`View ${match.fixture}`}
    >
      <img
        src={match.posterImage ?? match.topImage}
        alt={match.posterAlt ?? match.topAlt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035] group-focus-visible:scale-[1.035]"
        style={{ objectPosition: match.posterPosition ?? match.topPosition }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050606]/95 via-[#050606]/56 to-[#050606]/12" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050606]/46 via-transparent to-[#050606]/10" />
      <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7 lg:p-8">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">{match.competition}</p>
            <span className="rounded-full border border-[#68E6A0]/24 bg-[#68E6A0]/12 px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-[#D9FFE9]">
              {match.demand}
            </span>
          </div>
          <h3 className={`mt-4 max-w-[12ch] font-['Space_Grotesk'] font-black leading-[0.94] text-[#F4F3EE] ${featured ? 'text-4xl sm:text-6xl lg:text-7xl' : 'text-3xl sm:text-4xl lg:text-[2.55rem]'}`}>
            {match.fixture}
          </h3>
          <p className="mt-5 max-w-xl text-sm font-bold leading-relaxed text-[#F4F3EE]/82 sm:text-base">
            {match.date} · {match.stadium}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-black uppercase tracking-[0.12em] text-[#F4F3EE]">
            <span>From {match.price}</span>
            <span className="text-[#F4F3EE]/68">{match.listings}</span>
            <span className="inline-flex items-center gap-2 text-[#68E6A0] sm:ml-auto">
              View event
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

function ChoiceSplit({ choice, setChoice, onNavigateToMarketplace, onNavigateToSell }) {
  return (
    <section id="matchday" className="bg-[#050606] px-0 py-20">
      <div className="px-5 sm:px-8 lg:px-12"><div className="mx-auto mb-12 max-w-[1440px]"><h2 className="font-['Space_Grotesk'] text-5xl font-black leading-[0.9] tracking-tight text-[#F4F3EE] sm:text-7xl">WHAT BRINGS YOU<br />TO THE EVENT?</h2></div></div>
      <div className="flex min-h-[560px] flex-col lg:flex-row">
        <ChoiceSide kind="buy" active={choice === 'buy'} onSelect={setChoice} onNavigate={onNavigateToMarketplace} />
        <ChoiceSide kind="sell" active={choice === 'sell'} onSelect={setChoice} onNavigate={onNavigateToSell} />
      </div>
    </section>
  );
}

function ChoiceSide({ kind, active, onSelect, onNavigate }) {
  const isBuy = kind === 'buy';
  const selectSide = () => onSelect(kind);
  const navigateFromCta = (event) => {
    event.stopPropagation();
    onSelect(kind);
    onNavigate?.();
  };

  if (!isBuy) {
    return (
      <div
        onMouseEnter={selectSide}
        onFocusCapture={selectSide}
        className={`group relative min-h-[460px] overflow-hidden text-left transition-[flex] duration-500 ease-out focus:outline-none focus-visible:ring-4 focus-visible:ring-[#68E6A0] lg:min-h-[620px] ${active ? 'lg:flex-[1.62]' : 'lg:flex-1'}`}
      >
        <img
          src={sellCrowdImage}
          alt="A sunset concert crowd gathered in front of a brightly lit outdoor stage"
          loading="lazy"
          decoding="async"
          width="1200"
          height="675"
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${active ? 'scale-105 brightness-105' : 'brightness-70'}`}
          style={{ objectPosition: '36% center' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050606] via-[#050606]/45 to-transparent" />
        <div className={`absolute bottom-0 left-0 right-0 p-8 transition-transform duration-500 sm:p-12 ${active ? 'translate-x-2' : ''}`}>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">SELL A TICKET</p>
          <h3 className="mt-5 max-w-[11ch] font-['Space_Grotesk'] text-5xl font-black leading-none text-[#F4F3EE] sm:text-6xl">Pass the experience on</h3>
          <p className="mt-5 max-w-md text-lg font-semibold leading-8 text-[#F4F3EE]/82 sm:text-xl">Plans change. Give another fan the chance to be there—and list your spare ticket in a few guided steps.</p>
          <button onClick={navigateFromCta} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F4F3EE] px-6 py-3 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050606]">Sell a ticket<ChevronRight className="h-4 w-4" /></button>
          <p className="mt-4 text-sm font-bold text-[#F4F3EE]/58">One account for buying and selling.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={selectSide}
      onFocusCapture={selectSide}
      className={`group relative min-h-[460px] overflow-hidden text-left transition-[flex] duration-500 ease-out focus:outline-none focus-visible:ring-4 focus-visible:ring-[#68E6A0] lg:min-h-[620px] ${active ? 'lg:flex-[1.62]' : 'lg:flex-1'}`}
    >
      <ResponsiveImage name={supporterImage} alt="Supporters packed inside a live event venue" className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${active ? 'scale-105 brightness-105' : 'brightness-70'}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050606] via-[#050606]/45 to-transparent" />
      <div className={`absolute bottom-0 left-0 right-0 p-8 transition-transform duration-500 sm:p-12 ${active ? 'translate-x-2' : ''}`}>
        <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Buy side</p>
        <h3 className="mt-5 font-['Space_Grotesk'] text-6xl font-black leading-none text-[#F4F3EE]">Buy Tickets</h3>
        <p className="mt-5 max-w-md text-xl font-semibold leading-8 text-[#F4F3EE]/82">Find your ticket for the next big live event.</p>
        <button onClick={navigateFromCta} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F4F3EE] px-6 py-3 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050606]">Buy Tickets<ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

function SellerManagementPanel({ className = '' }) {
  return (
    <div className={`rounded-[18px] border border-[#68E6A0]/18 bg-[#101313]/92 p-5 text-[#F4F3EE] shadow-[0_30px_80px_rgba(0,0,0,0.35)] ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Seller draft</p>
        <span className="rounded-full border border-[#F2B766]/35 px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#F2B766]">Review pending</span>
      </div>
      <div className="mt-5 grid gap-3">
        <div className="rounded-xl border border-[#F4F3EE]/10 bg-[#050606]/55 p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Event selection</p>
          <p className="mt-1 text-lg font-black">Sound Valley Live</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#F4F3EE]/10 bg-[#050606]/55 p-4">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Upload state</p>
            <p className="mt-1 font-black text-[#68E6A0]">File received</p>
          </div>
          <div className="rounded-xl border border-[#F4F3EE]/10 bg-[#050606]/55 p-4">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Listing price</p>
            <p className="mt-1 font-black text-[#F2B766]">SAR 390</p>
          </div>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#F4F3EE]/12"><div className="h-full w-2/3 rounded-full bg-[#68E6A0]" /></div>
      </div>
    </div>
  );
}

function Journey({ choice, onNavigateToMarketplace, onNavigateToSell }) {
  const [activeStep, setActiveStep] = useState(0);
  const steps = choice === 'buy' ? buySteps : sellSteps;
  const step = steps[activeStep];
  const StepIcon = step.icon;

  return (
    <section id="journey" className="bg-[#050606] px-5 py-24 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 lg:grid-cols-[0.9fr_0.85fr]">
        <div className="lg:max-w-[620px]">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">{choice === 'buy' ? 'Buy journey' : 'Sell journey'}</p>
          <h2 className="mt-5 font-['Space_Grotesk'] text-5xl font-black leading-[0.9] tracking-tight text-[#F4F3EE] sm:text-7xl">{step.title}</h2>
          <p className="mt-7 max-w-xl text-lg font-semibold leading-8 text-[#A4AAA6]">{step.text}</p>
          <div className="mt-9 flex items-center gap-3">{steps.map((item, index) => <button key={item.title} onClick={() => setActiveStep(index)} className={`h-2.5 rounded-full transition-all ${activeStep === index ? 'w-16 bg-[#68E6A0]' : 'w-7 bg-[#F4F3EE]/20'}`} aria-label={`Show step ${index + 1}: ${item.title}`} />)}</div>
          <div className="mt-9 flex flex-wrap gap-3">{steps.map((item, index) => { const Icon = item.icon; return <button key={item.title} onClick={() => setActiveStep(index)} className={`flex items-center gap-2 border px-4 py-3 text-sm font-black ${activeStep === index ? 'border-[#68E6A0] bg-[#68E6A0] text-[#050606]' : 'border-[#F4F3EE]/12 bg-[#101313] text-[#F4F3EE]/70'}`}><Icon className="h-4 w-4" />{item.title}</button>; })}</div>
          <button onClick={choice === 'buy' ? onNavigateToMarketplace : onNavigateToSell} className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#68E6A0] px-7 py-4 text-base font-black text-[#050606]">{choice === 'buy' ? 'Find an Event' : 'Submit listing'}<ArrowRight className="h-5 w-5" /></button>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="pointer-events-none absolute -left-6 top-12 z-0 hidden h-60 w-60 rounded-[22px] bg-[#143D36]/45 md:block" />
          <motion.div className="relative z-10" key={`${choice}-${activeStep}`} initial={{ opacity: 0, y: 18, rotateX: -4 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.45 }}>
            {choice === 'buy' ? <EventSelectionPanel activeStep={activeStep} /> : <SellerManagementPanel />}
          </motion.div>
          <div className="relative z-10 mt-6 flex items-center gap-3 text-[#F4F3EE]/72"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#68E6A0] text-[#050606]"><StepIcon className="h-5 w-5" /></span><span className="text-sm font-black uppercase tracking-[0.16em]">Step {activeStep + 1} of {steps.length}</span></div>
        </div>
      </div>
    </section>
  );
}

function EventSelectionPanel({ activeStep }) {
  return (
    <div className="overflow-hidden rounded-[18px] border border-[#F4F3EE]/12 bg-[#101313] p-4 shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Choose event</p>
        <span className="text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Step {activeStep + 1}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Football', eventImages.footballTop, 'center 55%'],
          ['Concert', eventImages.concertTop, 'center 45%'],
          ['Festival', eventImages.festivalTop, 'center']
        ].map(([label, src, position], index) => (
          <div key={label} className={`overflow-hidden rounded-xl border ${index === 0 ? 'border-[#68E6A0]' : 'border-[#F4F3EE]/12'} bg-[#050606]`}>
            <div className="relative aspect-[4/3]">
              <img src={src} alt="" loading="lazy" className="h-full w-full object-cover opacity-80" style={{ objectPosition: position }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050606] to-transparent" />
            </div>
            <p className="p-3 text-sm font-black text-[#F4F3EE]">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-[#F4F3EE]/10 bg-[#050606]/58 p-4">
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Active filters</p>
        <p className="mt-2 font-black text-[#F4F3EE]">Riyadh · This month · Verified resale</p>
      </div>
    </div>
  );
}

export default function LandingPage(props) {
  const { onNavigateToLanding, onNavigateToMarketplace, onNavigateToSell, onSearchSubmit } = props;
  const [choice, setChoice] = useState('buy');
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const heroScale = useTransform(scrollYProgress, [0, 0.18], reduceMotion ? [1, 1] : [1, 1.08]);
  const ticketY = useTransform(scrollYProgress, [0, 0.12], reduceMotion ? [0, 0] : [120, -12]);
  const ticketOpacity = useTransform(scrollYProgress, [0, 0.05], [0, 1]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <Header {...props} />
      <main>
        <section className="relative min-h-[100svh] overflow-hidden px-5 pt-28 sm:px-8 lg:px-12">
          <motion.div style={{ scale: heroScale }} className="absolute inset-0">
            <img src={mixedHeroImage} alt="Night live-event district with stadium, concert, festival and tennis venues" className="h-full w-full object-cover object-center" loading="eager" decoding="sync" fetchPriority="high" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#050606] via-[#050606]/82 to-[#050606]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050606] via-transparent to-[#050606]/42" />
          <div className="relative mx-auto grid min-h-[calc(100svh-7rem)] max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
            <motion.div className="min-w-0" initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <p className="mb-6 text-xs font-black uppercase tracking-[0.28em] text-[#68E6A0]">Live event ticket resale in Saudi Arabia</p>
              <h1 className="font-['Space_Grotesk'] text-6xl font-black leading-[0.84] tracking-tight text-[#F4F3EE] sm:text-8xl lg:text-[9rem]">THE EVENT<br />STARTS HERE.</h1>
              <motion.p initial={reduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.18 }} className="mt-8 max-w-2xl text-lg font-semibold leading-8 text-[#F4F3EE]/76 sm:text-xl">Buy and resell verified tickets for sports, concerts, festivals, theatre, comedy and other live events.</motion.p>
              <motion.div initial={reduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.28 }} className="mt-10 flex flex-col gap-3 sm:flex-row">
                <button onClick={onNavigateToMarketplace} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#68E6A0] px-7 py-4 text-base font-black text-[#050606]">Find an Event<ArrowRight className="h-5 w-5" /></button>
                <button onClick={onNavigateToSell} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F4F3EE]/18 bg-[#101313]/70 px-7 py-4 text-base font-black text-[#F4F3EE]">Sell a Ticket<WalletCards className="h-5 w-5" /></button>
              </motion.div>
            </motion.div>
            <motion.div style={{ y: ticketY, opacity: ticketOpacity }} className="pb-12 lg:pb-0"><PremiumMatchTicket phase="default" /></motion.div>
          </div>
        </section>

        <section className="bg-[#050606] px-5 py-10 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Upcoming now</p>
                <h2 className="mt-2 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">Live events across the Kingdom</h2>
              </div>
              <button onClick={onNavigateToMarketplace} className="hidden min-h-11 rounded-full border border-[#F4F3EE]/14 px-4 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] sm:inline-flex sm:items-center">Browse Events</button>
            </div>
	            <div className="grid gap-3 md:grid-cols-3">
	              {matches.map((match) => (
	                <button key={match.fixture} onClick={onNavigateToMarketplace} className="group relative min-h-44 overflow-hidden rounded-[14px] border border-[#F4F3EE]/10 bg-[#101313] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
	                  <img src={match.topImage} alt={match.topAlt} loading="eager" decoding="async" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: match.topPosition }} />
	                  <div className="absolute inset-0 bg-gradient-to-t from-[#050606] via-[#050606]/56 to-[#050606]/10" />
	                  <div className="absolute inset-0 bg-[#143D36]/10 mix-blend-multiply" />
	                  <div className="absolute bottom-0 left-0 right-0 p-4">
	                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">{match.competition}</p>
                    <p className="mt-2 font-['Space_Grotesk'] text-2xl font-black leading-tight text-[#F4F3EE]">{match.fixture}</p>
                    <p className="mt-2 text-sm font-bold text-[#F4F3EE]/76">{match.date} · {match.price}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <TrustSequence />

        <section id="matches" className="bg-[#143D36] px-5 py-32 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-14 max-w-5xl">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">Featured live events</p>
              <h2 className="mt-5 font-['Space_Grotesk'] text-5xl font-black leading-[0.9] tracking-tight text-[#F4F3EE] sm:text-7xl">EVENTS WORTH<br />SHOWING UP FOR.</h2>
              <p className="mt-6 max-w-2xl text-sm font-semibold uppercase tracking-[0.16em] text-[#F4F3EE]/58">Demo events with fictional team and artist names.</p>
            </div>
            <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]"><MatchPoster match={matches[0]} featured onSelect={onNavigateToMarketplace} /><div className="grid gap-6"><MatchPoster match={matches[1]} onSelect={onNavigateToMarketplace} /><MatchPoster match={matches[2]} onSelect={onNavigateToMarketplace} /></div></div>
          </div>
        </section>

        <ChoiceSplit choice={choice} setChoice={setChoice} onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToSell={onNavigateToSell} />
        <Journey choice={choice} onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToSell={onNavigateToSell} />

        <section className="relative min-h-screen overflow-hidden px-5 py-28 sm:px-8 lg:px-12">
          <ResponsiveImage name={tunnelImage} alt="Tunnel view leading toward a live event venue" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050606] via-[#050606]/72 to-[#050606]/16" />
          <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 lg:grid-cols-[1fr_0.86fr]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">Enter the venue</p>
              <h2 className="mt-6 font-['Space_Grotesk'] text-6xl font-black leading-[0.86] tracking-tight text-[#F4F3EE] sm:text-8xl">YOUR TICKET.<br />YOUR EVENT.<br />YOUR MOMENT.</h2>
              <p className="mt-8 max-w-xl text-xl font-semibold leading-8 text-[#F4F3EE]/74">Verified tickets for live events that matter.</p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <button onClick={onNavigateToMarketplace} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#68E6A0] px-7 py-4 text-base font-black text-[#050606]">Find an Event<ArrowRight className="h-5 w-5" /></button>
                <button onClick={onNavigateToSell} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F4F3EE]/18 bg-[#101313]/72 px-7 py-4 text-base font-black text-[#F4F3EE]">Sell a Ticket<Ticket className="h-5 w-5" /></button>
              </div>
            </div>
            <PremiumMatchTicket phase="entryReady" compact />
          </div>
        </section>
      </main>
    </div>
  );
}
