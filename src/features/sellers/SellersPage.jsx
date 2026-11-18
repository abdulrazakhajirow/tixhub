import React, { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Search, ShieldCheck, Star, Ticket, Trophy } from 'lucide-react';
import GlobalHeader from '../../components/common/GlobalHeader';
import { sellersApi } from '../../api/client';

const SORTS = {
  trust: { label: 'Highest Trust Score', fn: (a, b) => (b.trustScore ?? -1) - (a.trustScore ?? -1) || b.completedSales - a.completedSales },
  sales: { label: 'Most completed sales', fn: (a, b) => b.completedSales - a.completedSales },
  listings: { label: 'Most tickets for sale', fn: (a, b) => b.activeListings.length - a.activeListings.length },
  rating: { label: 'Best buyer rating', fn: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewCount - a.reviewCount },
};

// Top Sellers: every marketplace seller from the database, ranked by Trust Score.
export default function SellersPage(props) {
  const { onNavigateToSellerProfile } = props;
  const [sellers, setSellers] = useState([]);
  const [state, setState] = useState('loading');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('trust');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    sellersApi.list()
      .then(({ sellers: list }) => {
        // Only real marketplace sellers: at least one sale or one ticket for sale.
        setSellers(list.filter((seller) => seller.displayName !== 'Deleted user' && (seller.completedSales > 0 || seller.activeListings.length > 0)));
        setState('ready');
      })
      .catch(() => setState('error'));
  }, []);

  const visible = useMemo(() => sellers
    .filter((seller) => !verifiedOnly || seller.identityVerified)
    .filter((seller) => seller.displayName.toLowerCase().includes(query.trim().toLowerCase()))
    .sort(SORTS[sort].fn), [sellers, query, sort, verifiedOnly]);

  const totalListings = sellers.reduce((sum, seller) => sum + seller.activeListings.length, 0);

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE]">
      <GlobalHeader activeTab="sellers" {...props} />
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-10 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Marketplace sellers</p>
            <h1 className="mt-2 font-['Space_Grotesk'] text-4xl font-bold sm:text-5xl">Top Sellers</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A4AAA6]">
              Every seller on TixHub, ranked by Trust Score: 50% buyer ratings, 30% delivery record and 20% completed sales.
              Open a seller to see their reviews and all the tickets they are selling.
            </p>
          </div>
          {state === 'ready' && (
            <div className="grid grid-cols-2 gap-3 text-center">
              <Stat value={sellers.length} label="Sellers" />
              <Stat value={totalListings} label="Tickets for sale" />
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#F4F3EE]/10 bg-[#101313] p-4 sm:flex-row sm:items-center">
          <label className="flex min-h-11 flex-1 items-center gap-2 rounded-xl border border-[#F4F3EE]/10 bg-[#050606] px-3">
            <Search className="h-4 w-4 text-[#A4AAA6]" />
            <span className="sr-only">Search sellers</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search sellers by name" className="w-full bg-transparent text-sm outline-none placeholder:text-[#A4AAA6]/70" />
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-[#A4AAA6]">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-11 rounded-xl border border-[#F4F3EE]/10 bg-[#050606] px-3 text-sm text-[#F4F3EE] outline-none">
              {Object.entries(SORTS).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => setVerifiedOnly((v) => !v)} aria-pressed={verifiedOnly}
            className={`min-h-11 rounded-xl border px-4 text-xs font-black ${verifiedOnly ? 'border-[#68E6A0] bg-[#68E6A0]/15 text-[#68E6A0]' : 'border-[#F4F3EE]/14 text-[#A4AAA6]'}`}>
            Identity verified only
          </button>
        </div>

        {state === 'loading' && <p className="mt-8 text-sm text-[#A4AAA6]" role="status">Loading sellers...</p>}
        {state === 'error' && <p className="mt-8 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm font-bold text-rose-200" role="alert">Sellers could not be loaded. Check that the server is running, then refresh.</p>}
        {state === 'ready' && visible.length === 0 && <p className="mt-8 text-sm text-[#A4AAA6]">No sellers match your search.</p>}

        <ol className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((seller, index) => (
            <li key={seller.id}>
              <button type="button" onClick={() => onNavigateToSellerProfile?.({ sellerId: seller.id, returnTo: '/sellers' })}
                className="flex h-full w-full flex-col rounded-3xl border border-[#F4F3EE]/10 bg-[#101313] p-5 text-left transition hover:border-[#68E6A0]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black ${sort === 'trust' && index < 3 ? 'bg-[#F2B766] text-[#050606]' : 'bg-[#050606] text-[#A4AAA6]'}`}>
                      {sort === 'trust' && index === 0 ? <Trophy className="h-4 w-4" /> : index + 1}
                    </span>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#143D36] font-['Space_Grotesk'] text-lg font-black text-[#68E6A0]">{seller.initials}</span>
                    <span>
                      <span className="block font-['Space_Grotesk'] text-lg font-bold leading-tight">{seller.displayName}</span>
                      <span className={`mt-1 inline-flex items-center gap-1 text-[11px] font-bold ${seller.identityVerified ? 'text-[#68E6A0]' : 'text-[#A4AAA6]'}`}>
                        {seller.identityVerified ? <BadgeCheck className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                        {seller.identityStatus}
                      </span>
                    </span>
                  </div>
                  <span className="text-right">
                    <span className="block font-['Space_Grotesk'] text-3xl font-bold text-[#68E6A0]">{seller.trustScore ?? '—'}</span>
                    <span className="block text-[10px] font-black uppercase tracking-widest text-[#A4AAA6]">{seller.trustScore == null ? 'New seller' : 'Trust Score'}</span>
                  </span>
                </div>
                {seller.trustScore != null && (
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#050606]" aria-hidden="true">
                    <div className="h-full rounded-full bg-[#68E6A0]" style={{ width: `${seller.trustScore}%` }} />
                  </div>
                )}
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <Metric icon={Star} value={seller.rating != null ? seller.rating.toFixed(1) : '—'} label={`${seller.reviewCount} reviews`} />
                  <Metric icon={BadgeCheck} value={seller.completedSales} label="sales" />
                  <Metric icon={Ticket} value={seller.activeListings.length} label="for sale" />
                </dl>
                <p className="mt-4 text-[11px] font-semibold text-[#A4AAA6]">{seller.responseLabel} · member since {seller.memberSince}</p>
                <span className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl border border-[#68E6A0]/30 text-xs font-black text-[#68E6A0]">View profile & tickets</span>
              </button>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="rounded-2xl border border-[#F4F3EE]/10 bg-[#101313] px-5 py-3">
      <p className="font-['Space_Grotesk'] text-2xl font-bold text-[#F4F3EE]">{value}</p>
      <p className="text-[10px] font-black uppercase tracking-widest text-[#A4AAA6]">{label}</p>
    </div>
  );
}

function Metric({ icon: Icon, value, label }) {
  return (
    <div className="rounded-xl bg-[#050606] px-2 py-2.5">
      <dt className="sr-only">{label}</dt>
      <dd className="flex items-center justify-center gap-1 font-['Space_Grotesk'] text-base font-bold"><Icon className="h-3.5 w-3.5 text-[#F2B766]" />{value}</dd>
      <dd className="mt-0.5 text-[10px] font-bold text-[#A4AAA6]">{label}</dd>
    </div>
  );
}
