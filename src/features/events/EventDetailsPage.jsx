import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  Filter,
  RotateCcw,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import { getEventById } from '../../data/events';
import { loadEventListings } from '../../api/catalog';
import { prototypeListings, prototypeMatch, stadiumSections } from '../../data/matchDetails';
import { getSellerForListing } from '../../data/sellers';
import { eventKind, formatListingLocation, locationSchema } from '../../utils/ticketLocation';

const defaultFilters = {
  quantity: 'Any',
  stand: 'All',
  section: 'All',
  priceRange: 'Any',
  transferType: 'Any',
  verifiedOnly: true,
};

const sortOptions = ['Best value', 'Lowest price', 'Best view', 'Highest seller score'];

const bowlSections = [
  { id: 'N1', limited: false, path: 'M162 76 H288 L279 137 H174 Q164 126 154 108 Z', tierPath: 'M177 108 H281', labelX: 224, labelY: 111, dotX: 274, dotY: 92, markerX: 224, markerY: 86 },
  { id: 'N2', limited: true, path: 'M296 76 H384 L389 137 H291 Z', tierPath: 'M300 108 H380', labelX: 340, labelY: 111, dotX: 372, dotY: 92, markerX: 340, markerY: 86 },
  { id: 'N3', limited: false, path: 'M392 76 H518 L526 108 Q516 126 506 137 H401 Z', tierPath: 'M399 108 H503', labelX: 456, labelY: 111, dotX: 506, dotY: 92, markerX: 456, markerY: 86 },
  { id: 'E1', limited: false, path: 'M505 146 H566 Q586 170 592 215 H505 Z', tierPath: 'M537 158 Q556 181 559 212', labelX: 546, labelY: 185, dotX: 570, dotY: 160, markerX: 578, markerY: 198 },
  { id: 'E2', limited: true, path: 'M505 223 H595 V247 H505 Z', tierPath: 'M538 235 H585', labelX: 548, labelY: 241, dotX: 580, dotY: 229, markerX: 580, markerY: 235 },
  { id: 'E3', limited: false, path: 'M505 255 H592 Q586 300 566 324 H505 Z', tierPath: 'M559 258 Q556 289 537 312', labelX: 546, labelY: 294, dotX: 570, dotY: 310, markerX: 578, markerY: 272 },
  { id: 'S1', limited: false, path: 'M174 333 H279 L288 394 H162 L154 362 Q164 344 174 333 Z', tierPath: 'M177 362 H281', labelX: 224, labelY: 369, dotX: 274, dotY: 379, markerX: 224, markerY: 384 },
  { id: 'S2', limited: true, path: 'M291 333 H389 L384 394 H296 Z', tierPath: 'M300 362 H380', labelX: 340, labelY: 369, dotX: 372, dotY: 379, markerX: 340, markerY: 384 },
  { id: 'S3', limited: false, path: 'M401 333 H506 Q516 344 526 362 L518 394 H392 Z', tierPath: 'M399 362 H503', labelX: 456, labelY: 369, dotX: 506, dotY: 379, markerX: 456, markerY: 384 },
  { id: 'W1', limited: false, path: 'M114 146 H175 V215 H88 Q94 170 114 146 Z', tierPath: 'M121 158 Q104 181 101 212', labelX: 134, labelY: 185, dotX: 109, dotY: 160, markerX: 102, markerY: 198 },
  { id: 'W2', limited: true, path: 'M85 223 H175 V247 H85 Z', tierPath: 'M96 235 H143', labelX: 132, labelY: 241, dotX: 105, dotY: 229, markerX: 100, markerY: 235 },
  { id: 'W3', limited: false, path: 'M88 255 H175 V324 H114 Q94 300 88 255 Z', tierPath: 'M101 258 Q104 289 121 312', labelX: 134, labelY: 294, dotX: 109, dotY: 310, markerX: 102, markerY: 272 },
];

export default function EventDetailsPage({
  matchId = prototypeMatch.id,
  onNavigateToMarketplace,
  onNavigateToCheckout,
  onNavigateToSellerProfile,
}) {
  const event = getEventById(matchId);
  const schema = locationSchema(event);
  const kind = eventKind(event);
  const [selectedSection, setSelectedSection] = useState('All');
  const [selectedListingId, setSelectedListingId] = useState('');
  const [filters, setFilters] = useState(defaultFilters);
  const [sort, setSort] = useState('Best value');
  const [status, setStatus] = useState('loading');
  const [isMapOpen, setIsMapOpen] = useState(true);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [showAllListings, setShowAllListings] = useState(false);
  const [expandedSellerId, setExpandedSellerId] = useState('');

  const [listingsVersion, setListingsVersion] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  // Load this event's active listings (with seller Trust Scores) from the API.
  useEffect(() => {
    let cancelled = false;
    if (!event) {
      setStatus('error');
      return undefined;
    }
    setStatus('loading');
    loadEventListings(event.id)
      .then(() => {
        if (cancelled) return;
        setListingsVersion((current) => current + 1);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [event, matchId, reloadKey]);

  useEffect(() => {
    if (selectedSection !== 'All') {
      setFilters((current) => ({
        ...current,
        section: selectedSection,
      }));
    }
  }, [selectedSection]);

  useEffect(() => {
    setShowAllListings(false);
  }, [filters, sort]);

  useEffect(() => {
    const listingId = new URLSearchParams(window.location.search).get('listing');
    const listing = prototypeListings.find((item) => item.id === listingId);
    if (!listing || selectedListingId === listing.id) return;
    setSelectedListingId(listing.id);
    setExpandedSellerId(listing.id);
    setSelectedSection(listing.section);
  }, [matchId, selectedListingId]);

  const selectedListing = prototypeListings.find((listing) => listing.id === selectedListingId);
  const selectedSectionMeta = stadiumSections.find((section) => section.id === selectedSection);

  const filteredListings = useMemo(() => {
    let result = prototypeListings.filter((listing) => {
      const matchesQuantity = filters.quantity === 'Any' || listing.quantity >= Number(filters.quantity);
      const matchesStand = filters.stand === 'All' || listing.stand === filters.stand;
      const matchesSection = filters.section === 'All' || listing.section === filters.section;
      const matchesPrice = filters.priceRange === 'Any' || listing.price <= Number(filters.priceRange);
      const matchesTransfer = filters.transferType === 'Any' || listing.transferType === filters.transferType;
      const matchesVerified = !filters.verifiedOnly || listing.identityVerified;
      return matchesQuantity && matchesStand && matchesSection && matchesPrice && matchesTransfer && matchesVerified;
    });

    result = [...result].sort((a, b) => {
      if (sort === 'Lowest price') return a.price - b.price;
      if (sort === 'Best view') return b.viewScore - a.viewScore;
      if (sort === 'Highest seller score') return b.trustScore - a.trustScore;
      return valueScore(b) - valueScore(a);
    });

    return result;
  }, [filters, sort, listingsVersion]);

  const activeFilterCount = useMemo(() => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === 'verifiedOnly') return value !== defaultFilters.verifiedOnly;
      return value !== defaultFilters[key];
    }).length;
  }, [filters]);

  const displayedListings = showAllListings ? filteredListings : filteredListings.slice(0, 4);
  const hiddenListingCount = Math.max(filteredListings.length - displayedListings.length, 0);

  const applySection = (sectionId) => {
    setSelectedSection(sectionId);
    setSelectedListingId('');
    if (sectionId !== 'All' && window.innerWidth < 1024) {
      setIsMapOpen(false);
    }
  };

  const clearFilters = () => {
    setFilters(defaultFilters);
    setSelectedSection('All');
    setSelectedListingId('');
  };

  const selectListing = (listing) => {
    setSelectedListingId(listing.id);
    setSelectedSection(listing.section);
  };

  const continueToCheckout = () => {
    if (!selectedListing || !onNavigateToCheckout) return;
    const seller = getSellerForListing(selectedListing);
    onNavigateToCheckout({
      id: selectedListing.id,
      listingId: selectedListing.id,
      title: event.title,
      eventTitle: event.title,
      date: `${event.date} • ${event.kickoff}`,
      venue: `${event.venueName}, ${event.city}`,
      price: selectedListing.price,
      priceFormatted: `SAR ${selectedListing.price.toLocaleString()}`,
      section: formatListingLocation(event, selectedListing).sectionLabel,
      seat: formatListingLocation(event, selectedListing).rowSeats,
      locationDisplay: formatListingLocation(event, selectedListing).compact,
      image: '/homepage/stadium-hero.avif',
      category: event.category,
      eventType: event.type,
      quantity: selectedListing.quantity,
      view: selectedListing.view,
      transferType: selectedListing.transferType,
      sellerId: selectedListing.sellerId,
      sellerInitials: selectedListing.sellerInitials,
      sellerName: seller?.displayName,
      sellerRating: seller?.rating,
      sellerReviewCount: seller?.reviewCount,
      sellerIdentityStatus: seller?.identityStatus,
      identityVerified: selectedListing.identityVerified,
      sellerTrust: selectedListing.trustScore,
      fee: selectedListing.fee,
      total: selectedListing.price + selectedListing.fee,
      matchId: event.id,
    });
  };

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-36 pt-8 sm:px-8 lg:px-12 lg:pb-16">
        <FixtureHeader event={event} onBack={onNavigateToMarketplace} />

        {status === 'loading' && <SeatMarketSkeleton />}
        {status === 'error' && <SeatMarketError onRetry={() => setReloadKey((current) => current + 1)} onBack={onNavigateToMarketplace} />}
        {status === 'ready' && (
          <>
            <MobileSectionControl
              event={event}
              selectedSection={selectedSection}
              setSelectedSection={applySection}
              isMapOpen={isMapOpen}
              setIsMapOpen={setIsMapOpen}
            />

            <section className="mt-6 grid gap-6 lg:grid-cols-[44%_minmax(0,56%)] lg:items-start">
              <aside className={`${isMapOpen ? 'block' : 'hidden'} lg:block`}>
                <div data-stadium-map-panel className="border border-[#F4F3EE]/10 bg-[#101313] p-4 sm:p-5">
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">{schema.selectorEyebrow}</p>
                      <h2 className="mt-1 font-['Space_Grotesk'] text-2xl font-black">{schema.selectorTitle}</h2>
                    </div>
                    <button
                      onClick={clearFilters}
                      className="shrink-0 pt-1 text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
                    >
                      View all sections
                    </button>
                  </div>

                  {kind === 'football' ? (
                    <StadiumDiagram
                      selectedSection={selectedSection}
                      selectedListing={selectedListing}
                      onSelectSection={applySection}
                    />
                  ) : (
                    <VenueAreaSelector
                      event={event}
                      selectedSection={selectedSection}
                      onSelectSection={applySection}
                    />
                  )}

                  <div className="mt-3 grid gap-2 text-sm">
                    <StatusLegend />
                    <SectionSummary event={event} selectedSectionMeta={selectedSectionMeta} selectedSection={selectedSection} />
                  </div>
                </div>
              </aside>

              <section className="min-w-0">
                <div className="bg-[#101313]">
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">THE TICKET MARKET</p>
                        <h2 className="mt-1 font-['Space_Grotesk'] text-2xl font-black">Verified ticket listings</h2>
                        <p className="mt-2 text-sm font-semibold text-[#A4AAA6]">
                          {filteredListings.length} tickets found · {activeFilterCount} active filter{activeFilterCount === 1 ? '' : 's'}
                        </p>
                      </div>

                      <VisibleFilters
                        event={event}
                        filters={filters}
                        setFilters={setFilters}
                        sort={sort}
                        setSort={setSort}
                        activeFilterCount={activeFilterCount}
                        openMoreFilters={() => setIsFilterDrawerOpen(true)}
                      />
                    </div>

                    {activeFilterCount > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <ActiveFilterChips filters={filters} clearFilters={clearFilters} />
                      </div>
                    )}

                    <BuyerProtectionNotice />
                  </div>

                  <div className="px-4 pb-5 sm:px-5">
                    {filteredListings.length === 0 ? (
                      <NoListingsState clearFilters={clearFilters} />
                    ) : (
                      <div className="space-y-3">
                        {displayedListings.map((listing) => (
                          <ListingRow
                            event={event}
                            key={listing.id}
                            listing={listing}
                            selected={listing.id === selectedListingId}
                            onSelect={() => selectListing(listing)}
                            expanded={expandedSellerId === listing.id}
                            onToggleSeller={() => setExpandedSellerId((current) => current === listing.id ? '' : listing.id)}
                            onViewSeller={() => onNavigateToSellerProfile?.({
                              sellerId: listing.sellerId,
                              returnTo: `/events/${event.id}?listing=${listing.id}`,
                            })}
                          />
                        ))}
                        {hiddenListingCount > 0 && (
                          <button
                            onClick={() => setShowAllListings(true)}
                            className="min-h-12 w-full border border-[#F4F3EE]/12 px-4 text-sm font-black text-[#F4F3EE] hover:border-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
                          >
                            Show more tickets ({hiddenListingCount})
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </section>

            {selectedListing && (
              <PurchaseSummary
                event={event}
                listing={selectedListing}
                onContinue={continueToCheckout}
                onViewSellerProfile={(sellerId) => onNavigateToSellerProfile?.({ sellerId, returnTo: `/events/${event.id}?listing=${selectedListing.id}` })}
              />
            )}


            <FilterDrawer
              open={isFilterDrawerOpen}
              onClose={() => setIsFilterDrawerOpen(false)}
              filters={filters}
              event={event}
              setFilters={setFilters}
              clearFilters={clearFilters}
            />
          </>
        )}
      </main>
    </div>
  );
}

function FixtureHeader({ event, onBack }) {
  if (!event) return null;

  return (
    <header className="overflow-hidden border border-[#F4F3EE]/10 bg-[#101313]">
      <div className="relative grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_300px] lg:items-stretch">
        <div className="relative z-10">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </button>
          <p className="mt-5 text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">{event.category} · {event.type}</p>
          <h1 className="mt-3 font-['Space_Grotesk'] text-4xl font-black leading-none tracking-tight sm:text-5xl">
            {event.title}
          </h1>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-[#A4AAA6]">
            <span>{event.date}</span>
            <span>{event.kickoff}</span>
            <span>{event.venueName}, {event.city}</span>
          </div>
          <p className="mt-5 text-sm font-black uppercase tracking-[0.12em] text-[#68E6A0]">
            {event.demand} demand · {event.listings} verified listings · {event.marketRange}
          </p>
        </div>
        <FixtureArtwork event={event} />
      </div>
    </header>
  );
}

function FixtureArtwork({ event }) {
  const objectPosition = categoryImagePosition(event?.category, event?.type);
  return (
    <div className="relative min-h-44 overflow-hidden border border-[#F4F3EE]/10 bg-[#050606]" aria-hidden="true">
      <img
        src="/event-imagery/category-panels.png"
        alt=""
        width="2172"
        height="724"
        loading="eager"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(20,61,54,0.42),rgba(5,6,6,0.78)_62%,rgba(5,6,6,0.92))]" />
      <div className="absolute right-5 top-5 flex h-14 w-14 items-center justify-center border border-[#F4F3EE]/20 bg-[#050606]/40 font-['Space_Grotesk'] text-xl font-black">
        {event?.symbol || 'GT'}
      </div>
    </div>
  );
}

function categoryImagePosition(category = '', type = '') {
  const value = `${category} ${type}`.toLowerCase();
  if (value.includes('football')) return '8% center';
  if (value.includes('tennis')) return '27% center';
  if (value.includes('concert')) return '47% center';
  if (value.includes('festival')) return '64% center';
  if (value.includes('theatre')) return '79% center';
  if (value.includes('comedy')) return '95% center';
  return '50% center';
}

function MobileSectionControl({ event, selectedSection, setSelectedSection, isMapOpen, setIsMapOpen }) {
  const schema = locationSchema(event);
  return (
    <section className="mt-5 grid gap-3 lg:hidden">
      <label className="block">
        <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-[#A4AAA6]">{schema.primaryLabel} selection</span>
        <select
          value={selectedSection}
          onChange={(event) => setSelectedSection(event.target.value)}
          className="min-h-12 w-full border border-[#F4F3EE]/12 bg-[#101313] px-3 py-3 text-base font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <option value="All">All areas</option>
          {stadiumSections.map((section) => (
            <option key={section.id} value={section.id}>{areaOptionLabel(event, section)}</option>
          ))}
        </select>
      </label>
      <button
        onClick={() => setIsMapOpen((current) => !current)}
        className="inline-flex min-h-12 items-center justify-between border border-[#F4F3EE]/12 bg-[#101313] px-4 text-sm font-black text-[#F4F3EE]"
        aria-expanded={isMapOpen}
      >
        {schema.selectorEyebrow}
        <ChevronDown className={`h-4 w-4 transition-transform ${isMapOpen ? 'rotate-180' : ''}`} />
      </button>
    </section>
  );
}

function VenueAreaSelector({ event, selectedSection, onSelectSection }) {
  return (
    <div className="grid gap-3 bg-[#0B0D0C] p-3 sm:grid-cols-2">
      {stadiumSections.slice(0, eventKind(event) === 'festival' ? 4 : 6).map((section) => {
        const selected = selectedSection === section.id;
        const details = getSectionDetails(section.id);
        return (
          <button
            key={section.id}
            onClick={() => onSelectSection(section.id)}
            className={`min-h-20 border px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] ${
              selected ? 'border-[#68E6A0] bg-[#68E6A0]/14' : 'border-[#F4F3EE]/10 bg-[#101313]'
            }`}
            aria-pressed={selected}
          >
            <span className="block text-sm font-black text-[#F4F3EE]">{areaOptionLabel(event, section)}</span>
            <span className="mt-1 block text-xs font-bold text-[#A4AAA6]">{details.count} listings · From SAR {details.fromPrice}</span>
            {section.availability === 'limited' && <span className="mt-2 inline-flex items-center gap-2 text-xs font-black text-[#F2B766]"><span className="h-2 w-2 rounded-full bg-[#F2B766]" />Limited</span>}
          </button>
        );
      })}
    </div>
  );
}

function StadiumDiagram({ selectedSection, selectedListing, onSelectSection }) {
  const highlightedSection = selectedListing?.section || selectedSection;
  const [activeSectionId, setActiveSectionId] = useState('');

  return (
    <div className="relative mx-auto w-full max-w-[680px] overflow-visible bg-[#0B0D0C] p-2">
      <svg
        viewBox="0 0 680 470"
        className="block h-auto w-full"
        role="img"
        aria-label="Interactive venue section map"
      >
        <rect x="66" y="42" width="548" height="386" rx="88" fill="#080A09" stroke="#24352D" strokeWidth="2" />
        <rect x="205" y="169" width="270" height="132" rx="4" fill="#10251A" stroke="#2A7E50" strokeWidth="1.5" />
        <line x1="340" y1="169" x2="340" y2="301" stroke="#3C9F67" strokeWidth="1" opacity="0.8" />
        <circle cx="340" cy="235" r="31" fill="none" stroke="#3C9F67" strokeWidth="1.2" />
        <rect x="205" y="204" width="39" height="62" fill="none" stroke="#3C9F67" strokeWidth="1" opacity="0.75" />
        <rect x="436" y="204" width="39" height="62" fill="none" stroke="#3C9F67" strokeWidth="1" opacity="0.75" />
        <text x="340" y="321" textAnchor="middle" fill="#68E6A0" fontSize="13" fontWeight="900" letterSpacing="2">PITCH</text>

        {bowlSections.map((section) => {
          const meta = getSectionDetails(section.id);
          const isSelected = highlightedSection === section.id;
          const isActive = activeSectionId === section.id;
          const tone = isSelected ? '#68E6A0' : section.limited ? '#1B2A23' : '#12281D';
          const stroke = isSelected ? '#F4F3EE' : isActive ? '#68E6A0' : '#2A7E50';
          const textFill = isSelected ? '#050606' : '#F4F3EE';

          return (
            <g
              key={section.id}
              role="button"
              tabIndex={0}
              focusable="true"
              aria-pressed={isSelected}
              aria-label={`${meta.stand} Stand, Section ${section.id}, from SAR ${meta.fromPrice}, ${meta.count} verified listings${section.limited ? ', limited availability' : ''}`}
              onClick={() => onSelectSection(section.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectSection(section.id);
                }
              }}
              onMouseEnter={() => setActiveSectionId(section.id)}
              onMouseLeave={() => setActiveSectionId('')}
              onFocus={() => setActiveSectionId(section.id)}
              onBlur={() => setActiveSectionId('')}
              className="cursor-pointer outline-none"
            >
              <rect
                x={section.labelX - 36}
                y={section.labelY - 33}
                width="72"
                height="58"
                fill="transparent"
              />
              <path d={section.path} fill={tone} stroke={stroke} strokeWidth={isSelected ? 4 : 2} />
              <path d={section.tierPath} fill="none" stroke="#68E6A0" strokeWidth="1" opacity={isSelected ? 0.42 : 0.22} />
              <text x={section.labelX} y={section.labelY} textAnchor="middle" fill={textFill} fontSize="18" fontWeight="900">
                {section.id}
              </text>
              <text x={section.labelX} y={section.labelY + 21} textAnchor="middle" fill={textFill} fontSize="10" fontWeight="800" opacity={isSelected ? 0.86 : 0.62}>
                SAR {meta.fromPrice}
              </text>
              {section.limited && <circle cx={section.dotX} cy={section.dotY} r="5" fill="#F2B766" />}
              {isSelected && <circle cx={section.markerX} cy={section.markerY} r="7" fill="#050606" stroke="#F4F3EE" strokeWidth="2" />}
            </g>
          );
        })}
      </svg>

      {activeSectionId && (
        <div className="pointer-events-none absolute left-4 top-4 max-w-[220px] bg-[#101313] px-3 py-2 text-xs font-bold text-[#F4F3EE] ring-1 ring-[#68E6A0]/35">
          <p className="text-[#68E6A0]">{getSectionDetails(activeSectionId).stand} Stand</p>
          <p>Section {activeSectionId}</p>
          <p>From SAR {getSectionDetails(activeSectionId).fromPrice}</p>
          <p>{getSectionDetails(activeSectionId).count} listings</p>
          {bowlSections.find((section) => section.id === activeSectionId)?.limited && <p className="text-[#F2B766]">Limited availability</p>}
        </div>
      )}
    </div>
  );
}

function SectionSummary({ event, selectedSectionMeta, selectedSection }) {
  if (!selectedSectionMeta) {
    return <p className="text-sm font-black text-[#F4F3EE]">All areas · {prototypeListings.length} verified listings · From SAR {lowestPrice(prototypeListings)}</p>;
  }

  const details = getSectionDetails(selectedSectionMeta.id);
  return (
    <p className="text-sm font-black text-[#F4F3EE]">
      {selectedSection === 'All' ? 'All areas' : areaOptionLabel(event, selectedSectionMeta)}
      <span className="block pt-1 text-xs font-bold text-[#A4AAA6]">
        {details.count} verified listing{details.count === 1 ? '' : 's'} · From SAR {details.fromPrice}
      </span>
    </p>
  );
}

function StatusLegend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-[#A4AAA6]">
      <LegendItem tone="border-[#68E6A0]/45 bg-[#101313]" label="Available" />
      <LegendItem tone="border-[#68E6A0] bg-[#68E6A0]" label="Selected" />
      <span className="inline-flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#F2B766]" aria-hidden="true" />
        Limited availability
      </span>
    </div>
  );
}

function LegendItem({ tone, label }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-3 w-5 border ${tone}`} aria-hidden="true" />
      {label}
    </span>
  );
}

function VisibleFilters({ event, filters, setFilters, sort, setSort, activeFilterCount, openMoreFilters }) {
  const schema = locationSchema(event);
  return (
    <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-[120px_140px_130px_160px_auto] 2xl:items-end">
      <FilterSelect label="Quantity" value={filters.quantity} options={['Any', '1', '2', '3', '4']} onChange={(value) => setFilters((current) => ({ ...current, quantity: value }))} />
      <FilterSelect label={schema.primaryLabel} value={filters.section} options={['All', ...stadiumSections.map((item) => item.id)]} formatOption={(value) => value === 'All' ? 'All' : areaOptionLabel(event, stadiumSections.find((item) => item.id === value) || { id: value })} onChange={(value) => setFilters((current) => ({ ...current, section: value }))} />
      <FilterSelect label="Price" value={filters.priceRange} options={['Any', '510', '540', '580']} onChange={(value) => setFilters((current) => ({ ...current, priceRange: value }))} />
      <FilterSelect label="Sort" value={sort} options={sortOptions} onChange={setSort} />
      <button
        onClick={openMoreFilters}
        className="min-h-11 border border-[#F4F3EE]/12 px-4 py-2 text-sm font-black text-[#F4F3EE] hover:border-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
      >
        More Filters
        {activeFilterCount > 0 && <span className="ml-2 bg-[#68E6A0] px-2 py-0.5 text-xs text-[#050606]">{activeFilterCount}</span>}
      </button>
    </div>
  );
}

function MoreFilterControls({ event, filters, setFilters }) {
  const schema = locationSchema(event);
  const areaField = schema.fields.find((field) => field.options);
  const areaOptions = ['All', ...(areaField?.options || []).filter((option) => option !== 'Not shown on ticket')];
  return (
    <>
      <FilterSelect label={schema.areaLabel} value={filters.stand} options={areaOptions} onChange={(value) => setFilters((current) => ({ ...current, stand: value, section: 'All' }))} />
      <FilterSelect label="Transfer type" value={filters.transferType} options={['Any', 'Instant mobile transfer', 'Mobile transfer', 'Seller confirms transfer']} onChange={(value) => setFilters((current) => ({ ...current, transferType: value }))} />
      <label className="flex min-h-11 items-center justify-between border border-[#F4F3EE]/10 bg-[#050606] px-3 py-2 text-xs font-black text-[#F4F3EE]">
        Verified only
        <input
          type="checkbox"
          checked={filters.verifiedOnly}
          onChange={(event) => setFilters((current) => ({ ...current, verifiedOnly: event.target.checked }))}
          className="h-5 w-5 accent-[#68E6A0]"
        />
      </label>
    </>
  );
}

function FilterSelect({ label, value, options, onChange, formatOption: customFormatOption }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full border border-[#F4F3EE]/10 bg-[#050606] px-3 py-2 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
      >
        {options.map((option) => (
          <option key={option} value={option}>{customFormatOption ? customFormatOption(option) : formatFilterOption(label, option)}</option>
        ))}
      </select>
    </label>
  );
}

function ActiveFilterChips({ filters, clearFilters }) {
  const chips = Object.entries(filters).filter(([key, value]) => {
    if (key === 'verifiedOnly') return value !== defaultFilters.verifiedOnly;
    return value !== defaultFilters[key];
  });

  return (
    <>
      {chips.map(([key, value]) => (
        <span key={key} className="inline-flex items-center gap-2 border border-[#F4F3EE]/12 bg-[#050606] px-3 py-1.5 text-xs font-black text-[#F4F3EE]">
          {readableKey(key)}: {String(value)}
        </span>
      ))}
      <button onClick={clearFilters} className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
        Clear all
      </button>
    </>
  );
}

function BuyerProtectionNotice() {
  return (
    <div className="mt-4 flex items-start gap-3 bg-[#050606] px-4 py-3 text-sm font-semibold text-[#A4AAA6]">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#68E6A0]" />
      <p>Buyer Protection is included on every verified ticket. Pricing below shows ticket price plus marketplace fee before checkout.</p>
    </div>
  );
}

function ListingRow({ event, listing, selected, onSelect, expanded, onToggleSeller, onViewSeller }) {
  const total = listing.price + listing.fee;
  const location = formatListingLocation(event, listing);
  const seller = getSellerForListing(listing);

  return (
    <article
      className={`p-4 transition-colors sm:p-5 ${selected ? 'bg-[#68E6A0]/10 ring-1 ring-inset ring-[#68E6A0]' : 'bg-[#050606]'}`}
    >
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr_1fr_150px_130px] xl:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {listing.label && <span className="bg-[#68E6A0] px-2 py-1 text-[10px] font-black text-[#050606]">{listing.label}</span>}
            {selected && <span className="border border-[#68E6A0]/45 px-2 py-1 text-[10px] font-black text-[#68E6A0]">SELECTED</span>}
          </div>
          <h3 className="mt-2 font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">
            {location.primary}
          </h3>
          <p className="mt-1 text-sm font-semibold text-[#A4AAA6]">
            {location.secondary}
          </p>
        </div>

        <div className="grid gap-1 text-sm">
          <span className="font-black text-[#F4F3EE]">{listing.view}</span>
          <span className="font-semibold text-[#A4AAA6]">{listing.transferType}</span>
        </div>

        <div className="grid gap-2 text-sm">
          <span className="inline-flex items-center gap-2 font-black text-[#F4F3EE]">
            {seller?.initials || listing.sellerInitials} · Trust {listing.trustScore}
            <span className="inline-flex items-center gap-1 text-[#68E6A0]">
              <ShieldCheck className="h-4 w-4" />
              Verified
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <button
              onClick={onViewSeller}
              className="w-fit text-sm font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
            >
              View seller profile
            </button>
            <button
              onClick={onToggleSeller}
              className="w-fit text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
              aria-expanded={expanded}
            >
              Seller details
            </button>
          </div>
        </div>

        <div className="text-left xl:text-right">
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Total</p>
          <p className="font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">SAR {total}</p>
          <p className="text-xs font-bold text-[#A4AAA6]">Ticket SAR {listing.price} + fee SAR {listing.fee}</p>
        </div>

        <button
          onClick={onSelect}
          className="min-h-11 bg-[#68E6A0] px-4 py-3 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F3EE]"
        >
          Select Ticket
        </button>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-2 border-t border-[#F4F3EE]/10 pt-4 text-sm font-semibold text-[#A4AAA6] sm:grid-cols-3">
          <span>{seller?.displayName || `Seller ${listing.sellerInitials}`}</span>
          <span>{listing.completedTransfers} completed transfers</span>
          <span>{listing.quantity} tickets available</span>
          <button
            type="button"
            onClick={onViewSeller}
            className="w-fit text-left font-black text-[#68E6A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
          >
            Open public profile
          </button>
        </div>
      )}
    </article>
  );
}

function PurchaseSummary({ event, listing, onContinue, onViewSellerProfile }) {
  const total = listing.price + listing.fee;
  const location = formatListingLocation(event, listing);

  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 border-t border-[#68E6A0]/35 bg-[#101313] px-5 py-4 shadow-2xl shadow-black/40 lg:left-auto lg:right-12 lg:top-28 lg:bottom-auto lg:w-[340px] lg:border lg:px-5">
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Purchase summary</p>
          <p className="mt-2 text-sm font-black text-[#F4F3EE]">
            {location.primary}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#A4AAA6]">
            {location.secondary}
          </p>
        </div>
        <div className="grid gap-2 py-2 text-sm font-bold">
          <SummaryLine label="Seller trust" value={`${listing.trustScore || 98}% verified`} />
          <SummaryLine label="Ticket" value={`SAR ${listing.price}`} />
          <SummaryLine label="Fee" value={`SAR ${listing.fee}`} />
        </div>
        <button
          type="button"
          onClick={() => onViewSellerProfile?.(listing.sellerId || 'seller-ar')}
          className="text-left text-xs font-black text-[#68E6A0] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          Inspect seller profile & trust record →
        </button>
        <div className="border-t border-[#F4F3EE]/10 pt-3">
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Final total</p>
          <p className="font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE]">SAR {total}</p>
        </div>
        <button
          onClick={onContinue}
          className="min-h-12 bg-[#68E6A0] px-5 py-3 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F3EE]"
        >
          Continue to Checkout
        </button>
      </div>
    </aside>
  );
}


function SummaryLine({ label, value, strong = false }) {
  return (
    <div className={`flex items-center justify-between ${strong ? 'text-base text-[#F4F3EE]' : 'text-[#A4AAA6]'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function NoListingsState({ clearFilters }) {
  return (
    <div className="p-8 text-center">
      <Ticket className="mx-auto h-10 w-10 text-[#68E6A0]" />
      <h2 className="mt-4 font-['Space_Grotesk'] text-2xl font-black">No listings in this area.</h2>
      <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-[#A4AAA6]">
        This prototype area has no verified listings matching the current filters. View all areas to compare available tickets.
      </p>
      <button onClick={clearFilters} className="mt-5 inline-flex items-center gap-2 bg-[#68E6A0] px-4 py-3 text-sm font-black text-[#050606]">
        <RotateCcw className="h-4 w-4" />
        View all areas
      </button>
    </div>
  );
}

function SeatMarketSkeleton() {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[44%_minmax(0,56%)]" aria-label="Loading ticket market">
      <div className="h-[520px] animate-pulse border border-[#F4F3EE]/10 bg-[#101313]" />
      <div className="space-y-3">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-32 animate-pulse border border-[#F4F3EE]/10 bg-[#101313]">
            <div className="h-full w-2/3 bg-[#F4F3EE]/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

function SeatMarketError({ onRetry, onBack }) {
  return (
    <div className="mt-6 border border-[#E87064]/40 bg-[#101313] p-8">
      <AlertTriangle className="h-9 w-9 text-[#E87064]" />
      <h2 className="mt-4 font-['Space_Grotesk'] text-3xl font-black">Could not load this event.</h2>
      <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-[#A4AAA6]">
        This prototype event is not available. Retry the request or return to events.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={onRetry} className="border border-[#F4F3EE]/14 px-5 py-3 text-sm font-black text-[#F4F3EE]">Retry</button>
        <button onClick={onBack} className="bg-[#68E6A0] px-5 py-3 text-sm font-black text-[#050606]">Back to Events</button>
      </div>
    </div>
  );
}

function FilterDrawer({ open, onClose, event, filters, setFilters, clearFilters }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="More ticket filters">
      <button className="absolute inset-0 bg-[#050606]/72" onClick={onClose} aria-label="Close filters" />
      <div className="absolute bottom-0 left-0 right-0 max-h-[86vh] overflow-y-auto bg-[#101313] p-5 sm:left-auto sm:right-6 sm:top-24 sm:bottom-auto sm:w-[360px]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">Filters</h2>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center border border-[#F4F3EE]/12 text-[#F4F3EE]" aria-label="Close filters">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-4">
          <MoreFilterControls event={event} filters={filters} setFilters={setFilters} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={clearFilters} className="inline-flex items-center justify-center gap-2 border border-[#F4F3EE]/12 px-4 py-3 text-sm font-black text-[#F4F3EE]">
            <Filter className="h-4 w-4" />
            Clear
          </button>
          <button onClick={onClose} className="bg-[#68E6A0] px-4 py-3 text-sm font-black text-[#050606]">Apply</button>
        </div>
      </div>
    </div>
  );
}

function valueScore(listing) {
  return listing.viewScore * 1.2 + listing.trustScore - listing.price / 10;
}

function getSectionDetails(sectionId) {
  const section = stadiumSections.find((item) => item.id === sectionId);
  const listings = prototypeListings.filter((listing) => listing.section === sectionId);
  return {
    stand: section?.stand || 'Section',
    count: listings.length,
    fromPrice: lowestPrice(listings),
  };
}

function lowestPrice(listings) {
  if (listings.length === 0) return 505;
  return Math.min(...listings.map((listing) => listing.price));
}

function areaOptionLabel(event, section) {
  const kind = eventKind(event);
  const id = section?.id || '';
  const stand = section?.stand || 'Area';
  const maps = {
    football: `${stand} Stand - ${id}`,
    tennis: `${stand === 'North' ? 'Courtside' : stand === 'South' ? 'Baseline' : stand === 'East' ? 'Sideline' : 'Upper Court'} - ${id}`,
    concert: `${stand === 'North' ? 'Floor' : stand === 'South' ? 'Lower Bowl' : stand === 'East' ? 'Upper Bowl' : 'VIP Tier'} - ${id}`,
    festival: `${id === 'N1' ? 'General Admission' : id === 'N2' ? 'VIP Weekend' : id === 'N3' ? 'Premium Viewing' : 'Single Day Pass'}`,
    theatre: `${stand === 'North' ? 'Stalls' : stand === 'South' ? 'Balcony' : stand === 'East' ? 'Dress Circle' : 'Box'} - ${id}`,
    comedy: `${stand === 'North' ? 'Main Floor' : stand === 'South' ? 'Balcony' : stand === 'East' ? 'Premium Table' : 'Rear Floor'} - ${id}`,
  };
  return maps[kind] || `${stand} - ${id}`;
}

function readableKey(key) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase());
}

function formatFilterOption(label, value) {
  if ((label === 'Price range' || label === 'Price') && value !== 'Any') return `Under SAR ${value}`;
  if (label === 'Quantity' && value !== 'Any') return `${value}+`;
  return value;
}
