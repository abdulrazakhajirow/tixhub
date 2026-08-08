import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  ChevronDown,
  MapPin,
  Menu,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Ticket,
  TrendingUp,
  User,
  X
} from 'lucide-react';

const fixtures = [
  {
    id: 'RF-JW-1024',
    competition: 'Prototype Saudi Matchday',
    home: 'Riyadh Falcons',
    away: 'Jeddah Waves',
    dateBlock: '24 OCT',
    date: 'Saturday, 24 October',
    kickoff: '20:30',
    stadium: 'Kingdom Arena',
    city: 'Riyadh',
    price: 505,
    listings: 126,
    demand: 'High',
    stand: 'North',
    palette: 'from-[#143D36] via-[#1c7458] to-[#101313]',
    symbol: 'RF'
  },
  {
    id: 'DL-ES-1101',
    competition: 'Prototype Cup Night',
    home: 'Desert Lions',
    away: 'Eastern Stars',
    dateBlock: '01 NOV',
    date: 'Friday, 1 November',
    kickoff: '21:00',
    stadium: 'Prince Abdullah Al Faisal Stadium',
    city: 'Jeddah',
    price: 390,
    listings: 74,
    demand: 'Rising',
    stand: 'East',
    palette: 'from-[#3d2414] via-[#9d642c] to-[#101313]',
    symbol: 'DL'
  },
  {
    id: 'CU-RSA-1107',
    competition: 'Prototype Derby',
    home: 'Capital United',
    away: 'Red Sea Athletic',
    dateBlock: '07 NOV',
    date: 'Thursday, 7 November',
    kickoff: '19:45',
    stadium: 'Al-Awwal Park',
    city: 'Riyadh',
    price: 505,
    listings: 96,
    demand: 'Limited',
    stand: 'West',
    palette: 'from-[#10193d] via-[#275f8f] to-[#4d1822]',
    symbol: 'CU'
  },
  {
    id: 'NK-CFC-1115',
    competition: 'Prototype League Fixture',
    home: 'Najd Knights',
    away: 'Coastal FC',
    dateBlock: '15 NOV',
    date: 'Friday, 15 November',
    kickoff: '20:15',
    stadium: 'Mrsool Park',
    city: 'Riyadh',
    price: 280,
    listings: 58,
    demand: 'Medium',
    stand: 'South',
    palette: 'from-[#1f2f23] via-[#58724d] to-[#111313]',
    symbol: 'NK'
  },
  {
    id: 'KC-OU-1122',
    competition: 'Prototype Matchday',
    home: 'Kingdom Club',
    away: 'Oasis United',
    dateBlock: '22 NOV',
    date: 'Friday, 22 November',
    kickoff: '18:50',
    stadium: 'King Abdullah Sports City',
    city: 'Jeddah',
    price: 335,
    listings: 81,
    demand: 'High',
    stand: 'North',
    palette: 'from-[#143D36] via-[#607141] to-[#101313]',
    symbol: 'KC'
  }
];

const defaultFilters = {
  competition: 'All',
  city: 'All',
  date: 'This Month',
  price: 'Any',
  quantity: '2',
  stand: 'All',
  verifiedOnly: true
};

const sortOptions = ['Soonest', 'Lowest Price', 'Most Listings', 'Highest Demand'];
const dateControls = ['Today', 'This Week', 'This Month', 'Choose Date'];

export default function MarketplacePage({
  user = { name: 'Alex Rivera', isLoggedIn: true },
  onNavigateToLanding,
  onNavigateToMarketplace,
  onNavigateToSell,
  onNavigateToStubs,
  onNavigateToAuth,
  onNavigateToDetail
}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(defaultFilters);
  const [sort, setSort] = useState('Soonest');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [status, setStatus] = useState('ready');

  const activeFilterCount = useMemo(() => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === 'verifiedOnly') return value !== defaultFilters.verifiedOnly;
      return value !== defaultFilters[key];
    }).length;
  }, [filters]);

  const filteredFixtures = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let result = fixtures.filter((fixture) => {
      const searchable = `${fixture.home} ${fixture.away} ${fixture.stadium} ${fixture.city} ${fixture.competition}`.toLowerCase();
      const matchesQuery = !normalizedQuery || searchable.includes(normalizedQuery);
      const matchesCity = filters.city === 'All' || fixture.city === filters.city;
      const matchesCompetition = filters.competition === 'All' || fixture.competition === filters.competition;
      const matchesStand = filters.stand === 'All' || fixture.stand === filters.stand;
      const matchesPrice = filters.price === 'Any' || fixture.price <= Number(filters.price);
      return matchesQuery && matchesCity && matchesCompetition && matchesStand && matchesPrice;
    });

    result = [...result].sort((a, b) => {
      if (sort === 'Lowest Price') return a.price - b.price;
      if (sort === 'Most Listings') return b.listings - a.listings;
      if (sort === 'Highest Demand') return demandRank(b.demand) - demandRank(a.demand);
      return fixtures.indexOf(a) - fixtures.indexOf(b);
    });

    return result;
  }, [filters, query, sort]);

  const hasQueryNoResult = query.trim().length > 0 && filteredFixtures.length === 0;

  const viewFixture = (fixture) => {
    if (!onNavigateToDetail) return;
    onNavigateToDetail({
      id: fixture.id,
      title: `${fixture.home} vs ${fixture.away}`,
      eventTitle: `${fixture.home} vs ${fixture.away}`,
      date: `${fixture.date} • ${fixture.kickoff}`,
      venue: `${fixture.stadium}, ${fixture.city}`,
      price: fixture.price,
      priceFormatted: `${fixture.price.toLocaleString()} SAR`,
      section: `${fixture.stand} Stand`,
      seat: 'Section 112, Row G, Seat 18',
      image: '/homepage/stadium-hero.jpg'
    });
  };

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <AppHeader
        user={user}
        onNavigateToLanding={onNavigateToLanding}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToAuth={onNavigateToAuth}
      />

      <main className="mx-auto w-full max-w-[1440px] px-5 pb-20 pt-28 sm:px-8 lg:px-12">
        <section className="grid gap-8 border-b border-[#F4F3EE]/10 pb-10 lg:grid-cols-[1fr_420px] lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">Saudi Football Marketplace</p>
            <h1 className="mt-4 font-['Space_Grotesk'] text-5xl font-black leading-[0.9] tracking-tight sm:text-7xl">
              FIND YOUR<br />NEXT MATCH.
            </h1>
            <p className="mt-5 max-w-2xl text-lg font-semibold leading-8 text-[#A4AAA6]">
              Compare verified football ticket listings by fixture, seat and price.
            </p>
          </div>
          <MatchSearch query={query} setQuery={setQuery} setStatus={setStatus} />
        </section>

        <section className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {dateControls.map((date) => (
              <button
                key={date}
                onClick={() => setFilters((current) => ({ ...current, date }))}
                className={`border px-4 py-2 text-sm font-black transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] ${
                  filters.date === date
                    ? 'border-[#68E6A0] bg-[#68E6A0] text-[#050606]'
                    : 'border-[#F4F3EE]/12 bg-[#101313] text-[#F4F3EE]/72 hover:border-[#F4F3EE]/35'
                }`}
              >
                {date}
              </button>
            ))}
          </div>
          <button
            onClick={() => setIsFilterOpen(true)}
            className="inline-flex items-center justify-center gap-2 border border-[#F4F3EE]/14 bg-[#101313] px-4 py-3 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && <span className="bg-[#68E6A0] px-2 py-0.5 text-xs text-[#050606]">{activeFilterCount}</span>}
          </button>
        </section>

        <section className="mt-10">
          <FeaturedFixture fixture={fixtures[0]} onViewSeats={viewFixture} />
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 border border-[#F4F3EE]/10 bg-[#101313] p-5">
              <MatchFilters filters={filters} setFilters={setFilters} activeFilterCount={activeFilterCount} />
            </div>
          </aside>

          <section>
            <div className="mb-4 flex flex-col gap-4 border-b border-[#F4F3EE]/10 pb-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-black text-[#F4F3EE]">{filteredFixtures.length} verified fixtures</p>
                <p className="mt-1 text-sm font-semibold text-[#A4AAA6]">
                  {activeFilterCount > 0 ? `${activeFilterCount} active filter${activeFilterCount === 1 ? '' : 's'}` : 'Browsing all Saudi prototype fixtures'}
                </p>
              </div>
              <label className="flex items-center gap-3 text-sm font-black text-[#A4AAA6]">
                Sort
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="border border-[#F4F3EE]/12 bg-[#101313] px-3 py-2 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
                >
                  {sortOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
            </div>

            {status === 'loading' && <LoadingSkeleton />}
            {status === 'error' && <ErrorState onRetry={() => setStatus('ready')} />}
            {status === 'ready' && filteredFixtures.length === 0 && (
              <EmptyState
                title={hasQueryNoResult ? 'No matches found for that search.' : 'No matches found.'}
                text={hasQueryNoResult ? 'Try another team, stadium or city.' : 'Reset filters to return to all available prototype fixtures.'}
                actionLabel="Reset search"
                onAction={() => {
                  setQuery('');
                  setFilters(defaultFilters);
                }}
              />
            )}
            {status === 'ready' && filteredFixtures.length > 0 && (
              <div className="space-y-3">
                {filteredFixtures.map((fixture) => (
                  <FixtureRow key={fixture.id} fixture={fixture} onViewSeats={viewFixture} />
                ))}
              </div>
            )}
          </section>
        </section>
      </main>

      <FilterDrawer
        open={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        setFilters={setFilters}
        activeFilterCount={activeFilterCount}
      />
    </div>
  );
}

function AppHeader({ user, onNavigateToLanding, onNavigateToMarketplace, onNavigateToSell, onNavigateToStubs, onNavigateToAuth }) {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-[#F4F3EE]/10 bg-[#050606]/92 px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-5">
        <button onClick={onNavigateToLanding} className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]" aria-label="Green Ticket Hub homepage">
          <span className="flex h-9 w-9 items-center justify-center border border-[#F4F3EE]/14 bg-[#101313]">
            <Ticket className="h-4 w-4 text-[#68E6A0]" />
          </span>
          <span className="font-['Space_Grotesk'] text-sm font-black uppercase tracking-[0.18em] text-[#F4F3EE]">Green Ticket Hub</span>
        </button>
        <nav className="hidden items-center gap-8 text-sm font-black text-[#A4AAA6] md:flex">
          <button onClick={onNavigateToMarketplace} className="text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Matches</button>
          <button onClick={onNavigateToSell} className="hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Sell</button>
          <button onClick={onNavigateToStubs} className="hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">My Tickets</button>
        </nav>
        <div className="flex items-center gap-2">
          <button className="flex h-10 w-10 items-center justify-center border border-[#F4F3EE]/12 text-[#A4AAA6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]" aria-label="Open search">
            <Search className="h-4 w-4" />
          </button>
          {user?.isLoggedIn && (
            <button className="hidden h-10 w-10 items-center justify-center border border-[#F4F3EE]/12 text-[#A4AAA6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] sm:flex" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={user?.isLoggedIn ? undefined : onNavigateToAuth}
            className="flex h-10 items-center gap-2 border border-[#F4F3EE]/12 px-3 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">{user?.isLoggedIn ? user.name.split(' ')[0] : 'Sign in'}</span>
          </button>
          <button className="flex h-10 w-10 items-center justify-center border border-[#F4F3EE]/12 text-[#A4AAA6] md:hidden" aria-label="Open menu">
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

function MatchSearch({ query, setQuery, setStatus }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setStatus('ready');
      }}
      className="relative"
    >
      <label htmlFor="match-search" className="sr-only">Search team, stadium or city</label>
      <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68E6A0]" />
      <input
        id="match-search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setStatus('ready');
        }}
        placeholder="Search team, stadium or city"
        className="h-16 w-full border border-[#F4F3EE]/12 bg-[#101313] pl-12 pr-4 text-base font-bold text-[#F4F3EE] placeholder:text-[#A4AAA6] focus:outline-none focus:ring-2 focus:ring-[#68E6A0]"
      />
    </form>
  );
}

function FeaturedFixture({ fixture, onViewSeats }) {
  return (
    <article className="relative overflow-hidden border border-[#F4F3EE]/12 bg-[#101313]">
      <FixtureArtwork fixture={fixture} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050606] via-[#050606]/72 to-[#050606]/12" />
      <div className="relative grid min-h-[460px] gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_360px] lg:p-10">
        <div className="flex flex-col justify-end">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">{fixture.competition}</p>
          <h2 className="mt-5 font-['Space_Grotesk'] text-5xl font-black leading-[0.9] sm:text-7xl">
            {fixture.home}
            <span className="block text-[#A4AAA6]">vs</span>
            {fixture.away}
          </h2>
          <div className="mt-8 grid gap-3 text-base font-bold text-[#F4F3EE]/84 sm:grid-cols-2">
            <span>{fixture.date}</span>
            <span>{fixture.kickoff}</span>
            <span>{fixture.stadium}, {fixture.city}</span>
            <span><PriceDisplay price={fixture.price} /></span>
          </div>
        </div>
        <div className="flex flex-col justify-end gap-4 border-t border-[#F4F3EE]/12 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <VerifiedBadge />
          <DemandIndicator demand={fixture.demand} />
          <p className="text-3xl font-black text-[#F4F3EE]">{fixture.listings} <span className="block text-sm uppercase tracking-[0.18em] text-[#A4AAA6]">verified listings</span></p>
          <button onClick={() => onViewSeats(fixture)} className="inline-flex items-center justify-center gap-2 bg-[#68E6A0] px-5 py-4 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F3EE]">
            View Seats
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

function MatchFilters({ filters, setFilters, activeFilterCount }) {
  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">Filters</h2>
        <span className="text-xs font-black text-[#A4AAA6]">{activeFilterCount} active</span>
      </div>
      <div className="space-y-4">
        <FilterSelect label="Competition" value={filters.competition} options={['All', ...new Set(fixtures.map((item) => item.competition))]} onChange={(value) => setFilters((current) => ({ ...current, competition: value }))} />
        <FilterSelect label="City" value={filters.city} options={['All', 'Riyadh', 'Jeddah']} onChange={(value) => setFilters((current) => ({ ...current, city: value }))} />
        <FilterSelect label="Date" value={filters.date} options={dateControls} onChange={(value) => setFilters((current) => ({ ...current, date: value }))} />
        <FilterSelect label="Price range" value={filters.price} options={['Any', '300', '400', '550']} onChange={(value) => setFilters((current) => ({ ...current, price: value }))} />
        <FilterSelect label="Ticket quantity" value={filters.quantity} options={['1', '2', '3', '4']} onChange={(value) => setFilters((current) => ({ ...current, quantity: value }))} />
        <FilterSelect label="Stand" value={filters.stand} options={['All', 'North', 'East', 'West', 'South']} onChange={(value) => setFilters((current) => ({ ...current, stand: value }))} />
        <label className="flex items-center justify-between border border-[#F4F3EE]/10 bg-[#050606] px-3 py-3 text-sm font-black text-[#F4F3EE]">
          Verified listings
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(event) => setFilters((current) => ({ ...current, verifiedOnly: event.target.checked }))}
            className="h-5 w-5 accent-[#68E6A0]"
          />
        </label>
        <button onClick={() => setFilters(defaultFilters)} className="inline-flex w-full items-center justify-center gap-2 border border-[#F4F3EE]/12 px-4 py-3 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
          <RotateCcw className="h-4 w-4" />
          Clear filters
        </button>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-[#A4AAA6]">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none border border-[#F4F3EE]/10 bg-[#050606] px-3 py-3 pr-9 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          {options.map((option) => <option key={option} value={option}>{formatOption(label, option)}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A4AAA6]" />
      </span>
    </label>
  );
}

function FixtureRow({ fixture, onViewSeats }) {
  return (
    <article className="group relative overflow-hidden border border-[#F4F3EE]/10 bg-[#101313] transition-colors hover:border-[#68E6A0]/45">
      <FixtureArtwork fixture={fixture} className="absolute right-0 top-0 hidden h-full w-1/3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 lg:block" />
      <div className="relative grid gap-4 p-4 sm:p-5 lg:grid-cols-[96px_1fr_150px_140px_130px] lg:items-center">
        <div className="w-fit border border-[#F4F3EE]/12 bg-[#050606] px-4 py-3 text-center">
          <p className="font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">{fixture.dateBlock.split(' ')[0]}</p>
          <p className="text-xs font-black text-[#A4AAA6]">{fixture.dateBlock.split(' ')[1]}</p>
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">{fixture.competition}</p>
          <h3 className="mt-2 font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">{fixture.home} vs {fixture.away}</h3>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-[#A4AAA6]">
            <span>{fixture.kickoff}</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{fixture.stadium}, {fixture.city}</span>
          </p>
        </div>
        <PriceDisplay price={fixture.price} />
        <div>
          <p className="text-sm font-black text-[#F4F3EE]">{fixture.listings}</p>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#A4AAA6]">verified listings</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-stretch">
          <DemandIndicator demand={fixture.demand} />
          <button onClick={() => onViewSeats(fixture)} className="inline-flex items-center justify-center gap-2 border border-[#F4F3EE]/14 px-4 py-3 text-sm font-black text-[#F4F3EE] hover:border-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
            View Seats
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

function FixtureArtwork({ fixture, className = '' }) {
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <div className={`absolute inset-0 bg-gradient-to-br ${fixture.palette}`} />
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(90deg,rgba(244,243,238,.16)_1px,transparent_1px),linear-gradient(rgba(244,243,238,.10)_1px,transparent_1px)] [background-size:64px_64px]" />
      <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F4F3EE]/18" />
      <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_50%_0%,rgba(244,243,238,0.42),transparent_48%)]" />
      <div className="absolute right-8 top-8 flex h-20 w-20 items-center justify-center rounded-full border border-[#F4F3EE]/20 bg-[#050606]/30 font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">
        {fixture.symbol}
      </div>
    </div>
  );
}

function PriceDisplay({ price }) {
  return (
    <div>
      <p className="text-xs font-black uppercase tracking-[0.14em] text-[#A4AAA6]">From</p>
      <p className="text-xl font-black text-[#F2B766]">SAR {price.toLocaleString()}</p>
    </div>
  );
}

function DemandIndicator({ demand }) {
  const tone = demand === 'High' ? 'text-[#68E6A0]' : demand === 'Limited' ? 'text-[#F2B766]' : 'text-[#A4AAA6]';
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-black ${tone}`}>
      <TrendingUp className="h-4 w-4" />
      Demand: {demand}
    </span>
  );
}

function VerifiedBadge() {
  return (
    <span className="inline-flex w-fit items-center gap-2 border border-[#68E6A0]/35 px-3 py-2 text-sm font-black text-[#68E6A0]">
      <ShieldCheck className="h-4 w-4" />
      Verified listings
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading matches">
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-28 animate-pulse border border-[#F4F3EE]/10 bg-[#101313]">
          <div className="h-full w-2/3 bg-[#F4F3EE]/5" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className="border border-[#F4F3EE]/10 bg-[#101313] px-6 py-16 text-center">
      <Ticket className="mx-auto h-10 w-10 text-[#68E6A0]" />
      <h2 className="mt-5 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-base font-semibold leading-7 text-[#A4AAA6]">{text}</p>
      <button onClick={onAction} className="mt-7 inline-flex items-center gap-2 bg-[#68E6A0] px-5 py-3 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F3EE]">
        {actionLabel}
      </button>
    </div>
  );
}

function ErrorState({ onRetry }) {
  return (
    <div className="border border-[#E87064]/40 bg-[#101313] px-6 py-12">
      <AlertTriangle className="h-8 w-8 text-[#E87064]" />
      <h2 className="mt-4 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">Could not load matches.</h2>
      <p className="mt-2 text-base font-semibold text-[#A4AAA6]">Retry the fixture board without losing your filters.</p>
      <button onClick={onRetry} className="mt-6 border border-[#F4F3EE]/14 px-5 py-3 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Retry</button>
    </div>
  );
}

function FilterDrawer({ open, onClose, filters, setFilters, activeFilterCount }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Match filters">
      <button className="absolute inset-0 bg-[#050606]/72" onClick={onClose} aria-label="Close filters" />
      <div className="absolute bottom-0 left-0 right-0 max-h-[86vh] overflow-y-auto bg-[#101313] p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">Filters</h2>
          <button onClick={onClose} className="flex h-10 w-10 items-center justify-center border border-[#F4F3EE]/12 text-[#F4F3EE]" aria-label="Close filters">
            <X className="h-5 w-5" />
          </button>
        </div>
        <MatchFilters filters={filters} setFilters={setFilters} activeFilterCount={activeFilterCount} />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={() => setFilters(defaultFilters)} className="border border-[#F4F3EE]/12 px-4 py-3 text-sm font-black text-[#F4F3EE]">Reset</button>
          <button onClick={onClose} className="bg-[#68E6A0] px-4 py-3 text-sm font-black text-[#050606]">Apply</button>
        </div>
      </div>
    </div>
  );
}

function demandRank(demand) {
  if (demand === 'High') return 3;
  if (demand === 'Rising') return 2;
  if (demand === 'Limited') return 1;
  return 0;
}

function formatOption(label, value) {
  if (label === 'Price range' && value !== 'Any') return `Under SAR ${value}`;
  return value;
}
