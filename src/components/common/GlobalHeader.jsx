import React, { useState, useRef, useEffect } from 'react';
import BrandLogo from '../auth/BrandLogo';
import {
  Search,
  Bell,
  TicketCheck,
  UserCheck,
  BarChart3,
  Settings,
  Star,
  LogOut,
  ChevronDown,
  CheckCircle2
} from 'lucide-react';

export default function GlobalHeader({
  activeTab = 'marketplace',
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToProfile,
  onNavigateToDashboard,
  onNavigateToSettings,
  onNavigateToReview,
  user = { name: 'Alex Rivera', email: 'alex.rivera@example.sa', isLoggedIn: true }
}) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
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
    { label: 'Marketplace', key: 'marketplace', action: onNavigateToMarketplace },
    { label: 'Events', key: 'events', action: onNavigateToEvents || onNavigateToMarketplace },
    { label: 'Sell', key: 'sell', action: onNavigateToSell },
  ];

  const userMenuItems = [
    { label: 'My Stubs', icon: TicketCheck, action: onNavigateToStubs || onNavigateToMarketplace },
    { label: 'Seller Profile', icon: UserCheck, action: onNavigateToProfile || onNavigateToMarketplace },
    { label: 'Seller Dashboard', icon: BarChart3, action: onNavigateToDashboard || onNavigateToMarketplace },
    { label: 'Account Settings', icon: Settings, action: onNavigateToSettings || onNavigateToMarketplace },
    { label: 'Rate Experience', icon: Star, action: onNavigateToReview || onNavigateToMarketplace },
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
      message: 'Your seller profile status is now 100% verified with Trust Badge.',
      time: '1h ago',
      unread: false,
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#0B1120]/90 border-b border-slate-800/80 px-4 sm:px-8 lg:px-12 py-3.5 flex items-center justify-between selection:bg-[#1FCB8C] selection:text-[#0B1120]">

      {/* Brand Logo */}
      <div onClick={onNavigateToMarketplace} className="cursor-pointer shrink-0">
        <BrandLogo />
      </div>

      {/* Center Nav Links (Public Top-Level Pages Only) */}
      <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
        {topNavItems.map((item) => {
          const isActive = activeTab.toLowerCase() === item.key;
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
        <div className="relative hidden sm:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, venues..."
            className="bg-[#141B2E] border border-slate-800 rounded-full pl-9 pr-4 py-1.5 text-xs w-44 lg:w-56 placeholder:text-slate-500 text-slate-200 focus:outline-none focus:border-[#1FCB8C] transition-colors"
          />
        </div>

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

        {/* User Account Profile Menu Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => {
              setIsUserMenuOpen(!isUserMenuOpen);
              setIsNotificationsOpen(false);
            }}
            className="flex items-center gap-2 p-1.5 hover:bg-slate-800/60 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-800"
          >
            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#1FCB8C]/40 shadow-sm flex-shrink-0">
              <img
                src="/PHOTO-2026-07-26-01-35-47.jpg"
                alt={user.name}
                className="w-full h-full object-cover"
              />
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
                    if (onNavigateToAuth) onNavigateToAuth();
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

        {/* Guest Sign In Button */}
        {!user.isLoggedIn && (
          <button
            onClick={onNavigateToAuth}
            className="hidden sm:inline-flex bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold text-xs px-4 py-2 rounded-full transition-all cursor-pointer shadow-md shadow-[#1FCB8C]/20"
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}
