import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Ticket,
  TrendingUp,
  X
} from 'lucide-react';
import { prototypeEvents } from '../../data/events';
import GlobalHeader from '../../components/common/GlobalHeader';

const events = prototypeEvents;

const defaultFilters = {
  category: 'All',
  city: 'All',
  date: 'This Month',
  price: 'Any',
  quantity: '2',
  area: 'All',
  verifiedOnly: true
};

const sortOptions = ['Soonest', 'Lowest Price', 'Most Listings', 'Highest Demand'];
const dateControls = ['Today', 'This Week', 'This Month', 'Choose Date'];
const categoryOptions = [
  { label: 'All events', value: 'All', slug: 'all' },
  { label: 'Sports', value: 'Sports', slug: 'sports' },
  { label: 'Concerts', value: 'Concerts', slug: 'concerts' },
  { label: 'Festivals', value: 'Festivals', slug: 'festivals' },
  { label: 'Theatre', value: 'Theatre', slug: 'theatre' },
  { label: 'Comedy', value: 'Comedy', slug: 'comedy' },
];

export default function MarketplacePage({
  user = { name: 'Alex Rivera', isLoggedIn: true },
  onNavigateToMarketplace,
  onNavigateToSell,
  onNavigateToStubs,
  onNavigateToAuth,
  onNavigateToDashboard,
  onNavigateToProfile,
  onNavigateToSettings,
  onNavigateToReview,
  onNavigateToSupport,
  onLogout,
  onSearchSubmit,
  onNavigateToDetail
}) {
  const [query, setQuery] = useState(() => readQueryFromUrl());
  const [filters, setFilters] = useState(() => ({ ...defaultFilters, category: readCategoryFromUrl() }));
  const [sort, setSort] = useState('Soonest');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [status, setStatus] = useState('ready');
  const [locationSearch, setLocationSearch] = useState(() => window.location.search);
  const searchInputRef = useRef(null);
  const categorySectionRef = useRef(null);
  const categoryFilterRef = useRef(null);

  useEffect(() => {
    const syncQuery = () => {
      setQuery(readQueryFromUrl());
      setFilters((current) => ({ ...current, category: readCategoryFromUrl() }));
      setLocationSearch(window.location.search);
      setStatus('ready');
    };
    window.addEventListener('popstate', syncQuery);
    return () => window.removeEventListener('popstate', syncQuery);
  }, []);

  useEffect(() => {
    if (!shouldRevealCategoriesFromUrl()) return;
    const isMobile = window.matchMedia('(max-width: 1023px)').matches;
    if (isMobile) setIsFilterOpen(true);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.requestAnimationFrame(() => {
      const scrollTarget = isMobile ? categorySectionRef.current : categoryFilterRef.current?.closest('aside') || categorySectionRef.current;
      scrollTarget?.scrollIntoView({
        block: 'start',
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      window.requestAnimationFrame(() => {
        categoryFilterRef.current?.focus({ preventScroll: true });
      });
    });
  }, [locationSearch]);

  const submitSearch = (nextQuery = query) => {
    const trimmed = String(nextQuery).trim();
    const nextPath = trimmed ? `/events?q=${encodeURIComponent(trimmed)}` : '/events';
    if (`${window.location.pathname}${window.location.search}` !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setQuery(trimmed);
    setLocationSearch(window.location.search);
    setStatus('ready');
  };

  const openCategoriesView = () => {
    if (`${window.location.pathname}${window.location.search}` !== '/events?view=categories') {
      window.history.pushState({}, '', '/events?view=categories');
    }
    setQuery(readQueryFromUrl());
    setFilters((current) => ({ ...current, category: readCategoryFromUrl() }));
    setLocationSearch(window.location.search);
    setStatus('ready');
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    writeCategoryToUrl('All');
    setLocationSearch(window.location.search);
  };

  const activeFilterCount = useMemo(() => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === 'verifiedOnly') return value !== defaultFilters.verifiedOnly;
      return value !== defaultFilters[key];
    }).length;
  }, [filters]);

  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let result = events.filter((event) => {
      const searchable = `${event.title} ${event.type} ${event.venueName} ${event.city} ${event.category}`.toLowerCase();
      const matchesQuery = !normalizedQuery || searchable.includes(normalizedQuery);
      const matchesCity = filters.city === 'All' || event.city === filters.city;
      const matchesCategory = matchesEventCategory(event, filters.category);
      const matchesArea = filters.area === 'All' || event.area === filters.area;
      const matchesPrice = filters.price === 'Any' || event.price <= Number(filters.price);
      return matchesQuery && matchesCity && matchesCategory && matchesArea && matchesPrice;
    });

    result = [...result].sort((a, b) => {
      if (sort === 'Lowest Price') return a.price - b.price;
      if (sort === 'Most Listings') return b.listings - a.listings;
      if (sort === 'Highest Demand') return demandRank(b.demand) - demandRank(a.demand);
      return events.indexOf(a) - events.indexOf(b);
    });

    return result;
  }, [filters, query, sort]);

  const hasQueryNoResult = query.trim().length > 0 && filteredEvents.length === 0;

  const viewEvent = (event) => {
    if (!onNavigateToDetail) return;
    onNavigateToDetail({
      id: event.id,
      title: event.title,
      eventTitle: event.title,
      date: `${event.date} • ${event.kickoff}`,
      venue: `${event.venueName}, ${event.city}`,
      price: event.price,
      priceFormatted: `${event.price.toLocaleString()} SAR`,
      section: event.area,
      seat: event.category === 'Festivals' ? 'General admission entry' : 'Section A2, Row G, Seats 18-19',
      image: '/homepage/stadium-hero.jpg',
      category: event.category,
    });
  };

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <GlobalHeader
        activeTab={isCategoryRouteActive() ? 'categories' : 'marketplace'}
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToMarketplace}
        onNavigateToCategories={openCategoriesView}
        onNavigateToSell={onNavigateToSell}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onNavigateToSupport={onNavigateToSupport}
        onSearchSubmit={onSearchSubmit}
        onLogout={onLogout}
      />

      <main className="mx-auto w-full max-w-[1440px] px-5 pb-24 pt-8 sm:px-8 lg:px-12 md:pb-20">
        <section className="relative min-h-[280px] overflow-hidden border-b border-[#F4F3EE]/10 bg-[#101313] sm:min-h-[320px] lg:min-h-[360px]">
          <picture aria-hidden="true">
            <source media="(max-width: 640px)" srcSet="/photography/marketplace-mobile.webp" />
            <img
              src="/photography/marketplace-desktop.webp"
              alt=""
              width="1800"
              height="640"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          </picture>
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,6,6,0.96)_0%,rgba(5,6,6,0.82)_42%,rgba(5,6,6,0.38)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,61,54,0.18),rgba(5,6,6,0.58))]" />
          <div className="relative z-10 grid min-h-[280px] gap-8 p-5 sm:min-h-[320px] sm:p-8 lg:min-h-[360px] lg:grid-cols-[1fr_420px] lg:items-end lg:p-10">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">Saudi Live Event Marketplace</p>
              <h1 className="mt-4 font-['Space_Grotesk'] text-5xl font-black leading-[0.9] tracking-tight sm:text-7xl">
                FIND YOUR<br />NEXT LIVE EVENT.
              </h1>
              <p className="mt-5 max-w-2xl text-lg font-semibold leading-8 text-[#F4F3EE]/86">
                Compare verified tickets for sports, concerts, festivals, theatre, comedy and more.
              </p>
            </div>
            <MatchSearch query={query} setQuery={setQuery} setStatus={setStatus} onSubmitSearch={submitSearch} inputRef={searchInputRef} />
          </div>
        </section>

        <section id="categories" ref={categorySectionRef} className="mt-6 flex flex-col gap-4 scroll-mt-24 lg:flex-row lg:items-center lg:justify-between">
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
          <FeaturedFixture event={events[0]} onViewTickets={viewEvent} />
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 border border-[#F4F3EE]/10 bg-[#101313] p-5">
              <MatchFilters filters={filters} setFilters={setFilters} activeFilterCount={activeFilterCount} onCategoryChange={(value) => updateCategoryFilter(value, setFilters, setLocationSearch)} onReset={resetFilters} categoryRef={categoryFilterRef} />
            </div>
          </aside>

          <section className="min-w-0">
            <div className="mb-4 flex flex-col gap-4 border-b border-[#F4F3EE]/10 pb-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-black text-[#F4F3EE]">{filteredEvents.length} verified events</p>
                <p className="mt-1 text-sm font-semibold text-[#A4AAA6]">
                  {activeFilterCount > 0 ? `${activeFilterCount} active filter${activeFilterCount === 1 ? '' : 's'}` : 'Browsing all Saudi prototype events'}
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
            {status === 'ready' && filteredEvents.length === 0 && (
              <EmptyState
                title={hasQueryNoResult ? 'No events found for that search.' : 'No events found.'}
                text={hasQueryNoResult ? 'Try another artist, team, venue or city.' : 'Reset filters to return to all available prototype events.'}
                actionLabel="Reset search"
                onAction={() => {
                  setQuery('');
                  resetFilters();
                  submitSearch('');
                }}
              />
            )}
            {status === 'ready' && filteredEvents.length > 0 && (
              <div className="space-y-3">
                {filteredEvents.map((event) => (
                  <FixtureRow key={event.id} fixture={event} onViewSeats={viewEvent} />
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
          onCategoryChange={(value) => updateCategoryFilter(value, setFilters, setLocationSearch)}
          onReset={resetFilters}
          categoryRef={categoryFilterRef}
          activeFilterCount={activeFilterCount}
        />
    </div>
  );
}

function MatchSearch({ query, setQuery, setStatus, onSubmitSearch, inputRef }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmitSearch(query);
      }}
      className="relative"
    >
      <label htmlFor="match-search" className="sr-only">Search event, venue or city</label>
      <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68E6A0]" />
      <input
        id="match-search"
        ref={inputRef}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setStatus('ready');
        }}
        placeholder="Search event, venue or city"
        className="h-16 w-full border border-[#F4F3EE]/12 bg-[#101313] pl-12 pr-4 text-base font-bold text-[#F4F3EE] placeholder:text-[#A4AAA6] focus:outline-none focus:ring-2 focus:ring-[#68E6A0]"
      />
    </form>
  );
}

function FeaturedFixture({ event, onViewTickets }) {
  const image = featuredEventImage(event);
  const demandLabel = formatDemandLabel(event.demand);

  return (
    <button
      type="button"
      onClick={() => onViewTickets(event)}
      className="group relative block w-full min-w-0 overflow-hidden rounded-[22px] border border-[#F4F3EE]/12 bg-[#101313] text-left shadow-[0_22px_70px_rgba(0,0,0,0.28)] transition-colors hover:border-[#68E6A0]/38 focus:outline-none focus-visible:border-[#68E6A0] focus-visible:ring-2 focus-visible:ring-[#68E6A0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050606]"
      aria-label={`View tickets for ${event.title}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out motion-reduce:transition-none md:group-hover:scale-[1.025] md:group-focus-visible:scale-[1.025]"
          style={{ objectPosition: image.position }}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(5,6,6,0.94)_0%,rgba(5,6,6,0.72)_58%,rgba(5,6,6,0.38)_100%)] md:block" />
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#050606]/94 via-[#050606]/30 to-transparent md:block" />
      <div className="relative grid min-w-0 gap-7 bg-[#101313] p-5 sm:p-7 md:min-h-[430px] md:content-between md:bg-transparent lg:min-h-[440px] lg:grid-cols-[minmax(0,1fr)_minmax(260px,30%)] lg:items-end lg:gap-8 lg:p-9">
        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#68E6A0]">{event.category} · {event.type}</p>
          <h2 className="mt-4 max-w-[12ch] font-['Space_Grotesk'] text-[clamp(2.35rem,8vw,4.4rem)] font-black leading-[0.92] text-[#F4F3EE] md:text-[clamp(3rem,7vw,5rem)] lg:text-[clamp(3.35rem,5vw,5rem)]">
            {event.title}
          </h2>
          <p className="mt-5 text-base font-bold leading-7 text-[#F4F3EE]/86 md:text-lg">
            {shortDate(event.date)} · {event.kickoff}
          </p>
          <p className="mt-2 text-base font-semibold leading-7 text-[#A4AAA6]">
            {event.venueName}, {event.city}
          </p>
          <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-[#F4F3EE]">
            From <span className="text-[#68E6A0]">SAR {event.price.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-4 rounded-[18px] bg-[#050606]/44 p-4 md:flex-row md:items-center md:justify-between lg:flex-col lg:items-stretch lg:justify-end lg:p-5">
          <span className="inline-flex w-fit items-center rounded-full bg-[#68E6A0]/14 px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-[#D9FFE9]">
            {demandLabel}
          </span>
          <p className="min-w-0 text-xl font-black text-[#F4F3EE] md:text-2xl lg:text-3xl">
            {event.listings} <span className="block text-xs uppercase tracking-[0.16em] text-[#A4AAA6] md:inline md:text-sm lg:block">verified listings</span>
          </p>
          <span className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#68E6A0] px-5 py-3 text-sm font-black text-[#050606] transition-colors group-hover:bg-[#7DF0AE] group-focus-visible:bg-[#7DF0AE]">
            View tickets
            <ArrowRight className="h-4 w-4 transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-1 group-focus-visible:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </div>
    </button>
  );
}

function featuredEventImage(event) {
  if (event.category === 'Concerts') {
    return {
      src: '/event-imagery/concert-sound-valley-dubai.webp',
      alt: 'Concert crowd under stage lighting at a live arena event',
      width: 1600,
      height: 900,
      position: 'center 45%',
    };
  }

  if (event.category === 'Festivals') {
    return {
      src: '/event-imagery/festival-banban-night-al-ain.webp',
      alt: 'Outdoor festival dome illuminated at night',
      width: 1600,
      height: 900,
      position: 'center',
    };
  }

  if (event.category === 'Theatre & Comedy') {
    return {
      src: '/event-imagery/concert-mosaic-wide-stage.webp',
      alt: 'Live performance stage viewed from an audience area',
      width: 1600,
      height: 900,
      position: 'center',
    };
  }

  return {
    src: '/homepage/stadium-hero.webp',
    alt: 'Floodlit football stadium at night with supporters around the pitch',
    width: 1824,
    height: 1368,
    position: 'center',
  };
}

function formatDemandLabel(demand) {
  if (demand === 'High') return 'High demand';
  if (demand === 'Medium') return 'Medium demand';
  if (demand === 'Low') return 'Low demand';
  return demand;
}

function shortDate(date) {
  return date.replace(/^\w+,\s*/, '');
}

function MatchFilters({ filters, setFilters, activeFilterCount, onCategoryChange, onReset, categoryRef }) {
  const categoryValues = categoryOptions.map((item) => item.value);
  const visibleCategoryValues = categoryValues.includes(filters.category) ? categoryValues : [...categoryValues, filters.category];
  const categoryLabels = Object.fromEntries(categoryOptions.map((item) => [item.value, item.label]));
  if (!categoryLabels[filters.category]) categoryLabels[filters.category] = 'Unknown category';

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">Filters</h2>
        <span className="text-xs font-black text-[#A4AAA6]">{activeFilterCount} active</span>
      </div>
      <div className="space-y-4">
        <FilterSelect label="Category" value={filters.category} options={visibleCategoryValues} optionLabels={categoryLabels} onChange={onCategoryChange} selectRef={categoryRef} />
        <FilterSelect label="City" value={filters.city} options={['All', ...new Set(events.map((item) => item.city))]} onChange={(value) => setFilters((current) => ({ ...current, city: value }))} />
        <FilterSelect label="Date" value={filters.date} options={dateControls} onChange={(value) => setFilters((current) => ({ ...current, date: value }))} />
        <FilterSelect label="Price range" value={filters.price} options={['Any', '300', '400', '550']} onChange={(value) => setFilters((current) => ({ ...current, price: value }))} />
        <FilterSelect label="Ticket quantity" value={filters.quantity} options={['1', '2', '3', '4']} onChange={(value) => setFilters((current) => ({ ...current, quantity: value }))} />
        <FilterSelect label="Area" value={filters.area} options={['All', ...new Set(events.map((item) => item.area))]} onChange={(value) => setFilters((current) => ({ ...current, area: value }))} />
        <label className="flex items-center justify-between border border-[#F4F3EE]/10 bg-[#050606] px-3 py-3 text-sm font-black text-[#F4F3EE]">
          Verified listings
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(event) => setFilters((current) => ({ ...current, verifiedOnly: event.target.checked }))}
            className="h-5 w-5 accent-[#68E6A0]"
          />
        </label>
        <button onClick={onReset} className="inline-flex w-full items-center justify-center gap-2 border border-[#F4F3EE]/12 px-4 py-3 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
          <RotateCcw className="h-4 w-4" />
          Clear filters
        </button>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, optionLabels = {}, onChange, selectRef }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-[#A4AAA6]">{label}</span>
      <span className="relative block">
        <select
          ref={selectRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none border border-[#F4F3EE]/10 bg-[#050606] px-3 py-3 pr-9 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          {options.map((option) => <option key={option} value={option}>{optionLabels[option] || formatOption(label, option)}</option>)}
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
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">{fixture.category} · {fixture.type}</p>
          <h3 className="mt-2 font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">{fixture.title}</h3>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-[#A4AAA6]">
            <span>{fixture.kickoff}</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{fixture.venueName}, {fixture.city}</span>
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
            View Tickets
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

function FixtureArtwork({ fixture, className = '' }) {
  const imagePosition = categoryImagePosition(fixture.category);
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <img
        src="/event-imagery/category-panels.png"
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
        style={{ objectPosition: imagePosition }}
      />
      <div className={`absolute inset-0 bg-gradient-to-br ${fixture.palette} opacity-55`} />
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
  const tone = demand === 'High' ? 'text-[#68E6A0]' : demand === 'Medium' || demand === 'Limited' ? 'text-[#F2B766]' : 'text-[#A4AAA6]';
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-black ${tone}`}>
      <TrendingUp className="h-4 w-4" />
      Demand: {demand}
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading events">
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
      <h2 className="mt-4 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">Could not load events.</h2>
      <p className="mt-2 text-base font-semibold text-[#A4AAA6]">Retry the event board without losing your filters.</p>
      <button onClick={onRetry} className="mt-6 border border-[#F4F3EE]/14 px-5 py-3 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Retry</button>
    </div>
  );
}

function FilterDrawer({ open, onClose, filters, setFilters, onCategoryChange, onReset, categoryRef, activeFilterCount }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Event filters">
      <button className="absolute inset-0 bg-[#050606]/72" onClick={onClose} aria-label="Close filters" />
      <div className="absolute bottom-0 left-0 right-0 max-h-[86vh] overflow-y-auto bg-[#101313] p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">Filters</h2>
          <button onClick={onClose} className="flex h-10 w-10 items-center justify-center border border-[#F4F3EE]/12 text-[#F4F3EE]" aria-label="Close filters">
            <X className="h-5 w-5" />
          </button>
        </div>
        <MatchFilters filters={filters} setFilters={setFilters} activeFilterCount={activeFilterCount} onCategoryChange={onCategoryChange} onReset={onReset} categoryRef={categoryRef} />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={onReset} className="border border-[#F4F3EE]/12 px-4 py-3 text-sm font-black text-[#F4F3EE]">Reset</button>
          <button onClick={onClose} className="bg-[#68E6A0] px-4 py-3 text-sm font-black text-[#050606]">Apply</button>
        </div>
      </div>
    </div>
  );
}

function demandRank(demand) {
  // Demand levels from the API: High / Medium / Low (FR5).
  if (demand === 'High') return 3;
  if (demand === 'Medium' || demand === 'Rising') return 2;
  if (demand === 'Low' || demand === 'Limited') return 1;
  return 0;
}

function matchesEventCategory(event, selectedCategory) {
  if (selectedCategory === 'All') return true;
  if (selectedCategory === 'Theatre') return event.category === 'Theatre & Comedy' && event.type === 'Theatre';
  if (selectedCategory === 'Comedy') return event.category === 'Theatre & Comedy' && event.type === 'Comedy';
  return event.category === selectedCategory;
}

function updateCategoryFilter(value, setFilters, setLocationSearch) {
  setFilters((current) => ({ ...current, category: value }));
  writeCategoryToUrl(value);
  setLocationSearch(window.location.search);
}

function writeCategoryToUrl(value) {
  const params = new URLSearchParams(window.location.search);
  params.delete('view');
  if (value === 'All') {
    params.delete('category');
  } else {
    params.set('category', slugForCategory(value));
  }

  const nextSearch = params.toString();
  window.history.pushState({}, '', `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`);
}

function readCategoryFromUrl() {
  const slug = new URLSearchParams(window.location.search).get('category');
  if (!slug) return 'All';
  return categoryFromSlug(slug);
}

function shouldRevealCategoriesFromUrl() {
  return new URLSearchParams(window.location.search).get('view') === 'categories';
}

function isCategoryRouteActive() {
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'categories' || params.has('category');
}

function slugForCategory(value) {
  const option = categoryOptions.find((item) => item.value === value);
  return option?.slug || String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function categoryFromSlug(slug) {
  const normalized = String(slug).trim().toLowerCase();
  const option = categoryOptions.find((item) => item.slug === normalized);
  if (option) return option.value;
  return normalized;
}

function formatOption(label, value) {
  if (label === 'Price range' && value !== 'Any') return `Under SAR ${value}`;
  return value;
}

function readQueryFromUrl() {
  return new URLSearchParams(window.location.search).get('q') || '';
}

function categoryImagePosition(category) {
  if (category === 'Sports') return '18% center';
  if (category === 'Concerts') return '47% center';
  if (category === 'Festivals') return '63% center';
  if (category === 'Theatre & Comedy') return '88% center';
  return '50% center';
}
