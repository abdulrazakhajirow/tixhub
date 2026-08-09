import React, { useState, useRef, useEffect } from 'react';
import BrandLogo from '../auth/BrandLogo';
import {
  Search,
  Bell,
  TicketCheck,
  User,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  ChevronDown,
  CheckCircle2
} from 'lucide-react';

export default function GlobalHeader({
  activeTab = 'marketplace',
  onNavigateToLanding,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToLogin,
  onNavigateToRegister,
  onLogout,
  onNavigateToStubs,
  onNavigateToProfile,
  onNavigateToDashboard,
  onNavigateToSettings,
  onNavigateToReview,
  onNavigateToSupport,
  onNavigateToCategories,
  onSearchSubmit,
  user = { name: '', email: '', isLoggedIn: false }
}) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const userMenuRef = useRef(null);
  const notifMenuRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const topNavItems = [
    { label: 'Events', key: 'marketplace', action: onNavigateToEvents || onNavigateToMarketplace },
    { label: 'Categories', key: 'categories', action: onNavigateToCategories || (() => pushSpaRoute('/events#categories')) },
    { label: 'Sell', key: 'sell', action: onNavigateToSell },
    { label: 'My Tickets', key: 'stubs', action: onNavigateToStubs },
  ];

  const userMenuItems = [
    { label: 'My Tickets', icon: TicketCheck, action: onNavigateToStubs || onNavigateToMarketplace },
    { label: 'My Listings', icon: TicketCheck, action: () => {
      window.localStorage.setItem('greenticket-account-preferred-tab-v1', 'listings');
      (onNavigateToDashboard || onNavigateToMarketplace)?.();
    } },
    { label: 'Selling Dashboard', icon: BarChart3, action: onNavigateToDashboard || onNavigateToMarketplace },
    { label: 'My Profile', icon: User, action: onNavigateToProfile || onNavigateToMarketplace },
    { label: 'Settings', icon: Settings, action: onNavigateToSettings || onNavigateToMarketplace },
    { label: 'Help & Support', icon: HelpCircle, action: onNavigateToSupport || (() => pushSpaRoute('/support')) },
    { label: 'Rate Experience', icon: CheckCircle2, action: onNavigateToReview || onNavigateToMarketplace },
  ];

  const mockNotifications = [
    {
      id: 1,
      title: 'Ticket Sold!',
      message: 'Your stub #GT-88291 for Eco-Vibe Music Festival was sold for 1,250 SAR.',
      time: '10m ago',
      unread: true,
    },
    {
      id: 2,
      title: 'Verification Complete',
      message: 'Your account verification status is now complete for prototype buying and selling.',
      time: '1h ago',
      unread: false,
    },
  ];

  const submitSearch = (event) => {
    event.preventDefault();
    onSearchSubmit?.(searchQuery);
    setIsMobileSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-slate-800/80 bg-[#0B1120]/90 px-4 py-3.5 backdrop-blur-xl selection:bg-[#1FCB8C] selection:text-[#0B1120] sm:px-8 lg:px-12">

      {/* Brand Logo */}
      <button
        type="button"
        onClick={onNavigateToLanding || (() => pushSpaRoute('/'))}
        className="cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]"
        aria-label="Go to Green Ticket Hub homepage"
      >
        <BrandLogo />
      </button>

      {/* Center Nav Links (Public Top-Level Pages Only) */}
      <nav className="hidden items-center gap-6 text-sm font-medium xl:flex">
        {topNavItems.map((item) => {
          const activeKey = activeTab === 'events' || activeTab === 'matches' ? 'marketplace' : activeTab.toLowerCase();
          const isActive = activeKey === item.key;
          return (
            <button
              key={item.label}
              onClick={item.action}
              className={`transition-colors cursor-pointer text-sm font-medium py-1 ${
                isActive
                  ? 'text-[#1FCB8C] font-bold border-b-2 border-[#1FCB8C]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        </nav>

      {/* Right Utilities */}
      <div className="flex items-center gap-3 sm:gap-4">

        {/* Global Search Bar */}
        <form
          className="relative hidden xl:flex"
          role="search"
          onSubmit={submitSearch}
        >
          <label htmlFor="global-search" className="sr-only">Search events and venues</label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            id="global-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, venues..."
            className="bg-[#141B2E] border border-slate-800 rounded-l-full pl-9 pr-3 py-1.5 text-xs w-44 lg:w-56 placeholder:text-slate-500 text-slate-200 focus:outline-none focus:border-[#1FCB8C] transition-colors"
          />
          <button
            type="submit"
            className="inline-flex min-h-8 items-center justify-center rounded-r-full border border-l-0 border-slate-800 bg-[#141B2E] px-3 text-slate-300 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]"
            aria-label="Search events"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        <button
          type="button"
          onClick={() => setIsMobileSearchOpen((current) => !current)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C] xl:hidden"
          aria-label="Open search"
          aria-expanded={isMobileSearchOpen}
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifMenuRef}>
          <button
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              setIsUserMenuOpen(false);
            }}
            className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-800/60 rounded-xl cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1FCB8C] ring-2 ring-[#0B1120]" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#141B2E] border border-slate-800 rounded-2xl shadow-2xl p-4 space-y-3 z-50 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="font-['Space_Grotesk'] text-sm font-bold text-white">Notifications</h4>
                <span className="text-[10px] font-mono font-bold bg-[#1FCB8C]/15 text-[#1FCB8C] px-2 py-0.5 rounded-full">
                  2 NEW
                </span>
              </div>

              <div className="space-y-2.5">
                {mockNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-2.5 rounded-xl border text-xs space-y-1 transition-colors ${
                      notif.unread
                        ? 'bg-[#0B1120] border-[#1FCB8C]/40 text-slate-200'
                        : 'bg-[#0B1120]/50 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1FCB8C]" />
                        {notif.title}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{notif.time}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-300">{notif.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {user.isLoggedIn ? (
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => {
                setIsUserMenuOpen(!isUserMenuOpen);
                setIsNotificationsOpen(false);
              }}
              className="flex items-center gap-2 p-1.5 hover:bg-slate-800/60 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-800"
            >
              <div className="grid h-7 w-7 place-items-center rounded-full border border-[#1FCB8C]/40 bg-[#101313] text-[11px] font-black text-[#1FCB8C]">
                {user.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'GT'}
              </div>
              <span className="hidden sm:inline font-bold text-xs text-white max-w-[90px] truncate">
                {user.name}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#141B2E] border border-slate-800 rounded-2xl shadow-2xl p-2 space-y-1 z-50 animate-in fade-in zoom-in-95 duration-200">
              {/* User Header */}
              <div className="px-3 py-2 border-b border-slate-800 space-y-0.5">
                <p className="font-bold text-xs text-white">{user.name}</p>
                <p className="text-[11px] font-mono text-slate-400 truncate">{user.email}</p>
              </div>

              {/* Menu Links */}
              <div className="py-1 space-y-0.5">
                {userMenuItems.map((menu) => {
                  const Icon = menu.icon;
                  return (
                    <button
                      key={menu.label}
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        if (menu.action) menu.action();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer text-left"
                    >
                      <Icon className="w-4 h-4 text-[#1FCB8C]" />
                      <span>{menu.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Divider & Sign out */}
              <div className="border-t border-slate-800 pt-1">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                  if (onLogout) onLogout();
                }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 text-rose-400" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={onNavigateToLogin || onNavigateToAuth}
              className="min-h-10 px-3 text-xs font-bold text-slate-300 hover:text-white"
            >
              Log in
            </button>
            <button
              onClick={onNavigateToRegister || onNavigateToAuth}
              className="hidden min-h-10 bg-[#68E6A0] px-4 text-xs font-black text-[#050606] sm:inline-flex sm:items-center"
            >
              Register
            </button>
          </div>
        )}
      </div>
      {isMobileSearchOpen && (
        <form
          role="search"
          onSubmit={submitSearch}
          className="absolute left-4 right-4 top-[calc(100%+0.5rem)] z-50 flex rounded-2xl border border-slate-800 bg-[#141B2E] p-2 shadow-2xl xl:hidden"
        >
          <label htmlFor="global-search-mobile" className="sr-only">Search events and venues</label>
          <input
            id="global-search-mobile"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search events, venues..."
            className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm font-bold text-slate-100 outline-none placeholder:text-slate-500"
          />
          <button type="submit" className="min-h-11 rounded-xl bg-[#68E6A0] px-4 text-xs font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            Search
          </button>
        </form>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-800 bg-[#0B1120]/96 px-2 py-2 text-[11px] font-black text-slate-400 backdrop-blur xl:hidden">
        <button onClick={onNavigateToMarketplace} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]">Discover</button>
        <button onClick={onNavigateToEvents || onNavigateToMarketplace} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]">Events</button>
        <button onClick={onNavigateToSell} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]">Sell</button>
        <button onClick={onNavigateToStubs} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]">Tickets</button>
        <button onClick={() => setIsUserMenuOpen((current) => !current)} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCB8C]">Account</button>
      </nav>
    </header>
  );
}

function pushSpaRoute(path) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}
