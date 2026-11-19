import React, { useState, useRef, useEffect } from 'react';
import BrandLogo from '../../features/auth/BrandLogo';
import { accountNavigation, activeNavigationKey, topNavigation } from '../../app/navigation';
import { storageKeys, writeText } from '../../storage/prototypeStorage';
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
  const accountButtonRef = useRef(null);
  const notificationButtonRef = useRef(null);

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

  useEffect(() => {
    function handleEscape(event) {
      if (event.key !== 'Escape') return;
      if (isUserMenuOpen) {
        setIsUserMenuOpen(false);
        accountButtonRef.current?.focus();
      }
      if (isNotificationsOpen) {
        setIsNotificationsOpen(false);
        notificationButtonRef.current?.focus();
      }
      if (isMobileSearchOpen) {
        setIsMobileSearchOpen(false);
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isUserMenuOpen, isNotificationsOpen, isMobileSearchOpen]);

  const topNavActions = {
    marketplace: onNavigateToEvents || onNavigateToMarketplace,
    categories: onNavigateToCategories || (() => pushSpaRoute('/events?view=categories')),
    sellers: () => pushSpaRoute('/sellers'),
    sell: onNavigateToSell,
    stubs: onNavigateToStubs,
  };
  const accountIcons = {
    tickets: TicketCheck,
    listings: TicketCheck,
    dashboard: BarChart3,
    profile: User,
    settings: Settings,
    support: HelpCircle,
    review: CheckCircle2,
  };
  const accountActions = {
    tickets: onNavigateToStubs || onNavigateToMarketplace,
    listings: () => {
      writeText(storageKeys.accountPreferredTab, 'listings');
      (onNavigateToDashboard || onNavigateToMarketplace)?.();
    },
    dashboard: onNavigateToDashboard || onNavigateToMarketplace,
    profile: onNavigateToProfile || onNavigateToMarketplace,
    settings: onNavigateToSettings || onNavigateToMarketplace,
    support: onNavigateToSupport || (() => pushSpaRoute('/support')),
    review: onNavigateToReview || onNavigateToMarketplace,
  };

  const mockNotifications = [
    {
      id: 1,
      title: 'Ticket Sold!',
      message: 'Your listing #TXH-LIST-8291 for Sound Valley Live was sold for 1,250 SAR.',
      time: '10m ago',
      unread: true,
    },
    {
      id: 2,
      title: 'Verification Complete',
      message: 'Your account is ready for buying and selling.',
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
    <>
    <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-[#F4F3EE]/10 bg-[#050606]/90 px-4 py-3.5 backdrop-blur-xl selection:bg-[#68E6A0] selection:text-[#050606] sm:px-8 lg:px-12">

      {/* Brand Logo */}
      <button
        type="button"
        onClick={onNavigateToLanding || (() => pushSpaRoute('/'))}
        className="cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        aria-label="Go to TixHub homepage"
      >
        <BrandLogo />
      </button>

      {/* Center Nav Links (Public Top-Level Pages Only) */}
      <nav className="hidden items-center gap-6 text-sm font-medium xl:flex">
        {topNavigation.map((item) => {
          const activeKey = activeNavigationKey(activeTab);
          const isActive = activeKey === item.key;
          return (
            <button
              key={item.label}
              onClick={topNavActions[item.key]}
              className={`transition-colors cursor-pointer text-sm font-medium py-1 ${
                isActive
                  ? 'text-[#68E6A0] font-bold border-b-2 border-[#68E6A0]'
                  : 'text-[#A4AAA6] hover:text-[#F4F3EE]'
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
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A4AAA6]/70" />
          <input
            id="global-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, venues..."
            className="bg-[#101313] border border-[#F4F3EE]/10 rounded-l-full pl-9 pr-3 py-1.5 text-xs w-44 lg:w-56 placeholder:text-[#A4AAA6]/70 text-[#F4F3EE] focus:outline-none focus:border-[#68E6A0] transition-colors"
          />
          <button
            type="submit"
            className="inline-flex min-h-8 items-center justify-center rounded-r-full border border-l-0 border-[#F4F3EE]/10 bg-[#101313] px-3 text-[#F4F3EE]/82 hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
            aria-label="Search events"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        <button
          type="button"
          onClick={() => setIsMobileSearchOpen((current) => !current)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#A4AAA6] hover:bg-[#F4F3EE]/8 hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0] xl:hidden"
          aria-label="Open search"
          aria-expanded={isMobileSearchOpen}
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifMenuRef}>
          <button
            ref={notificationButtonRef}
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              setIsUserMenuOpen(false);
            }}
            className="text-[#A4AAA6] hover:text-[#F4F3EE] transition-colors p-2 hover:bg-[#F4F3EE]/8 rounded-xl cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#68E6A0] ring-2 ring-[#050606]" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#101313] border border-[#F4F3EE]/10 rounded-2xl shadow-2xl p-4 space-y-3 z-50 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-[#F4F3EE]/10 pb-2">
                <h4 className="font-['Space_Grotesk'] text-sm font-bold text-[#F4F3EE]">Notifications</h4>
                <span className="text-[10px] font-mono font-bold bg-[#68E6A0]/15 text-[#68E6A0] px-2 py-0.5 rounded-full">
                  2 NEW
                </span>
              </div>

              <div className="space-y-2.5">
                {mockNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-2.5 rounded-xl border text-xs space-y-1 transition-colors ${
                      notif.unread
                        ? 'bg-[#050606] border-[#68E6A0]/40 text-[#F4F3EE]'
                        : 'bg-[#050606]/50 border-[#F4F3EE]/10 text-[#A4AAA6]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#F4F3EE] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#68E6A0]" />
                        {notif.title}
                      </span>
                      <span className="text-[10px] font-mono text-[#A4AAA6]/70">{notif.time}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#F4F3EE]/82">{notif.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {user.isLoggedIn ? (
              <div className="relative" ref={userMenuRef}>
            <button
              ref={accountButtonRef}
              onClick={() => {
                setIsUserMenuOpen(!isUserMenuOpen);
                setIsNotificationsOpen(false);
              }}
              className="flex items-center gap-2 p-1.5 hover:bg-[#F4F3EE]/8 rounded-xl transition-all cursor-pointer border border-transparent hover:border-[#F4F3EE]/10"
            >
              <div className="grid h-7 w-7 place-items-center rounded-full border border-[#68E6A0]/40 bg-[#101313] text-[11px] font-black text-[#68E6A0]">
                {user.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'TH'}
              </div>
              <span className="hidden sm:inline font-bold text-xs text-[#F4F3EE] max-w-[90px] truncate">
                {user.name}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#A4AAA6]" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 max-h-[min(78vh,520px)] w-56 max-w-[calc(100vw-2rem)] overflow-y-auto bg-[#101313] border border-[#F4F3EE]/10 rounded-2xl shadow-2xl p-2 space-y-1 z-50 animate-in fade-in zoom-in-95 duration-200">
              {/* User Header */}
              <div className="px-3 py-2 border-b border-[#F4F3EE]/10 space-y-0.5">
                <p className="font-bold text-xs text-[#F4F3EE]">{user.name}</p>
                <p className="text-[11px] font-mono text-[#A4AAA6] truncate">{user.email}</p>
              </div>

              {/* Menu Links */}
              <div className="py-1 space-y-0.5">
                {accountNavigation.map((menu) => {
                  const Icon = accountIcons[menu.id];
                  return (
                    <button
                      key={menu.label}
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        accountActions[menu.id]?.();
                      }}
	                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#F4F3EE]/82 hover:text-[#F4F3EE] hover:bg-[#F4F3EE]/8 transition-colors cursor-pointer text-left"
                    >
                      <Icon className="w-4 h-4 text-[#68E6A0]" />
                      <span>{menu.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Divider & Sign out */}
              <div className="border-t border-[#F4F3EE]/10 pt-1">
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
              className="min-h-10 px-3 text-xs font-bold text-[#F4F3EE]/82 hover:text-[#F4F3EE]"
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
          className="absolute left-4 right-4 top-[calc(100%+0.5rem)] z-50 flex rounded-2xl border border-[#F4F3EE]/10 bg-[#101313] p-2 shadow-2xl xl:hidden"
        >
          <label htmlFor="global-search-mobile" className="sr-only">Search events and venues</label>
          <input
            id="global-search-mobile"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search events, venues..."
            className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-sm font-bold text-[#F4F3EE] outline-none placeholder:text-[#A4AAA6]/70"
          />
          <button type="submit" className="min-h-11 rounded-xl bg-[#68E6A0] px-4 text-xs font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
            Search
          </button>
        </form>
      )}
    </header>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#F4F3EE]/10 bg-[#050606]/96 px-2 py-2 text-[11px] font-black text-[#A4AAA6] backdrop-blur xl:hidden">
        <button onClick={onNavigateToCategories || (() => pushSpaRoute('/events?view=categories'))} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Categories</button>
        <button onClick={onNavigateToEvents || onNavigateToMarketplace} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Events</button>
        <button onClick={onNavigateToSell} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">Sell</button>
        <button onClick={onNavigateToStubs} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">My Tickets</button>
        <button onMouseDown={(event) => event.stopPropagation()} onClick={() => { if (!user.isLoggedIn) { (onNavigateToLogin || onNavigateToAuth || (() => pushSpaRoute('/login')))(); return; } setIsUserMenuOpen((current) => !current); setIsNotificationsOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="min-h-11 rounded-xl px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">{user.isLoggedIn ? 'Account' : 'Log in'}</button>
      </nav>
    </>
  );
}

function pushSpaRoute(path) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}
