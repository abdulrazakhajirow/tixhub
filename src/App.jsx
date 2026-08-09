import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './components/auth/AuthPage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';
import MarketplacePage from './components/marketplace/MarketplacePage';
import MatchDetailsPage from './components/matches/MatchDetailsPage';

import CheckoutPage from './components/checkout/CheckoutPage';
import OrderConfirmationPage from './components/confirmation/OrderConfirmationPage';
import SellPage from './components/sell/SellPage';
import SellerDashboardPage from './components/dashboard/SellerDashboardPage';
import ReviewPage from './components/review/ReviewPage';
import MyStubsPage from './components/stubs/MyStubsPage';
import SellerProfilePage from './components/profile/SellerProfilePage';
import AccountSettingsPage from './components/settings/AccountSettingsPage';
import NotFoundPage from './components/common/NotFoundPage';
import SupportPage from './components/support/SupportPage';
import { getEventById } from './data/events';

const defaultTicket = {
  id: 'RF-JW-1024',
  title: 'Riyadh Falcons vs Jeddah Waves',
  eventTitle: 'Riyadh Falcons vs Jeddah Waves',
  date: 'Saturday, 24 October • 20:30',
  venue: 'Kingdom Arena, Riyadh',
  price: 540,
  priceFormatted: '540 SAR',
  section: 'North Stand',
  seat: 'Section 112, Row G, Seat 18',
  image: '/homepage/stadium-hero.jpg',
};

const protectedPages = ['sell', 'stubs', 'dashboard', 'profile', 'settings', 'review'];

function readStoredCheckoutTicket() {
  try {
    const rawTicket = window.localStorage.getItem('greenticket-checkout-ticket');
    return rawTicket ? JSON.parse(rawTicket) : null;
  } catch {
    return null;
  }
}

function readPrototypeSession() {
  try {
    const session = JSON.parse(window.localStorage.getItem('greenticket-auth-session-v1') || 'null');
    if (!session?.isLoggedIn || !session?.email || !session?.name) return null;
    return session;
  } catch {
    return null;
  }
}

export default function App() {
  const locationKey = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

  const pageFromPath = () => {
    if (window.location.pathname.startsWith('/checkout/')) return 'checkout';
    const eventDetail = window.location.pathname.match(/^\/events\/([^/]+)/);
    if (eventDetail) return getEventById(eventDetail[1]) ? 'match-detail' : '404';
    const legacyDetail = window.location.pathname.match(/^\/matches\/([^/]+)/);
    if (legacyDetail) return getEventById(legacyDetail[1]) ? 'match-detail' : '404';
    if (window.location.pathname === '/events') return 'matches';
    if (window.location.pathname === '/matches') return 'matches';
    if (window.location.pathname === '/sell') return 'sell';
    if (window.location.pathname === '/my-tickets') return 'stubs';
    if (window.location.pathname === '/dashboard') return 'dashboard';
    if (window.location.pathname === '/profile') return 'profile';
    if (window.location.pathname === '/settings') return 'settings';
    if (window.location.pathname === '/review') return 'review';
    if (window.location.pathname === '/support') return 'support';
    if (window.location.pathname === '/login') return 'login';
    if (window.location.pathname === '/register') return 'register';
    if (window.location.pathname === '/forgot-password') return 'forgot-password';
    if (window.location.pathname === '/') return 'landing';
    return '404';
  };

  const [currentPage, setCurrentPage] = useState(pageFromPath);
  const [internalHistoryDepth, setInternalHistoryDepth] = useState(0);
  const [currentMatchId, setCurrentMatchId] = useState(() => {
    const checkout = window.location.pathname.match(/^\/checkout\/([^/]+)/);
    if (checkout) return checkout[1];
    const event = window.location.pathname.match(/^\/events\/([^/]+)/);
    if (event) return event[1];
    const match = window.location.pathname.match(/^\/matches\/([^/]+)/);
    return match?.[1] || 'RF-JW-1024';
  });

  const scrollPositionsRef = useRef(new Map());
  const currentLocationRef = useRef(locationKey());
  const pendingScrollRef = useRef({
    type: window.location.hash ? 'hash' : 'top',
    hash: window.location.hash.slice(1),
  });

  const saveScrollPosition = () => {
    scrollPositionsRef.current.set(currentLocationRef.current, window.scrollY);
  };

  const queueScrollForPath = (path, mode = 'top') => {
    const hash = path.includes('#') ? path.split('#')[1] : '';
    if (mode === 'restore') {
      pendingScrollRef.current = { type: 'restore', top: scrollPositionsRef.current.get(path) ?? 0 };
      return;
    }
    pendingScrollRef.current = hash ? { type: 'hash', hash } : { type: 'top' };
  };

  const pushAppPath = (path, pageSetter) => {
    saveScrollPosition();
    window.history.pushState({}, '', path);
    currentLocationRef.current = locationKey();
    queueScrollForPath(currentLocationRef.current);
    setInternalHistoryDepth((current) => current + 1);
    pageSetter?.();
  };

  useEffect(() => {
    const syncPageFromPath = () => {
      saveScrollPosition();
      currentLocationRef.current = locationKey();
      queueScrollForPath(currentLocationRef.current, 'restore');
      setInternalHistoryDepth((current) => Math.max(0, current - 1));
      const checkout = window.location.pathname.match(/^\/checkout\/([^/]+)/);
      if (checkout) {
        setCurrentMatchId(checkout[1]);
        setCheckoutTicket(readStoredCheckoutTicket());
        setCurrentPage('checkout');
        return;
      }
      const event = window.location.pathname.match(/^\/events\/([^/]+)/);
      if (event) {
        setCurrentMatchId(event[1]);
        setCurrentPage(getEventById(event[1]) ? 'match-detail' : '404');
        return;
      }
      const match = window.location.pathname.match(/^\/matches\/([^/]+)/);
      if (match) {
        setCurrentMatchId(match[1]);
        setCurrentPage(getEventById(match[1]) ? 'match-detail' : '404');
        return;
      }
      setCurrentPage(pageFromPath());
    };

    window.addEventListener('popstate', syncPageFromPath);
    return () => window.removeEventListener('popstate', syncPageFromPath);
  }, []);

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    const pending = pendingScrollRef.current;
    if (!pending) return;
    pendingScrollRef.current = null;

    const applyScroll = () => {
      if (pending.type === 'hash' && pending.hash) {
        const target = document.getElementById(decodeURIComponent(pending.hash));
        if (target) {
          target.scrollIntoView({ block: 'start', behavior: 'auto' });
          return;
        }
      }
      window.scrollTo({
        left: 0,
        top: pending.type === 'restore' ? pending.top : 0,
        behavior: 'auto',
      });
    };

    window.requestAnimationFrame(() => {
      applyScroll();
      window.requestAnimationFrame(applyScroll);
    });
  }, [currentPage, currentMatchId]);

  // Shared Global Application State
  const [selectedTicket, setSelectedTicket] = useState(readStoredCheckoutTicket() || defaultTicket);
  const [checkoutTicket, setCheckoutTicket] = useState(readStoredCheckoutTicket);

  const [orderData, setOrderData] = useState({
    orderId: 'GTH-8849-WEM',
    ticketCode: 'GTH-8849-WEM-A2-45',
    totalAmount: '1,295 SAR',
    date: 'Jul 30, 2026',
  });

  const [user, setUser] = useState(() => readPrototypeSession() || { name: '', email: '', isLoggedIn: false });

  const pathForPage = (pageId, ticketPayload = null, fallbackMatchId = currentMatchId) => {
    const nextPage = pageId === 'marketplace' ? 'matches' : pageId;
    const checkoutMatchId = nextPage === 'checkout'
      ? ticketPayload?.matchId || fallbackMatchId
      : null;
    if (nextPage === 'matches') return '/events';
    if (nextPage === 'match-detail') return `/events/${ticketPayload?.id || fallbackMatchId}`;
    if (nextPage === 'sell') return '/sell';
    if (nextPage === 'stubs') return '/my-tickets';
    if (nextPage === 'dashboard') return '/dashboard';
    if (nextPage === 'profile') return '/profile';
    if (nextPage === 'settings') return '/settings';
    if (nextPage === 'review') return '/review';
    if (nextPage === 'support') return '/support';
    if (nextPage === 'checkout') return `/checkout/${checkoutMatchId || fallbackMatchId}`;
    if (nextPage === 'login' || nextPage === 'auth') return '/login';
    if (nextPage === 'register') return '/register';
    if (nextPage === 'forgot-password') return '/forgot-password';
    if (nextPage === '404') return window.location.pathname;
    return '/';
  };

  useEffect(() => {
    if (!protectedPages.includes(currentPage) || user.isLoggedIn || readPrototypeSession()) return;
    window.localStorage.setItem('greenticket-auth-intended-path-v1', pathForPage(currentPage));
    setCurrentPage('login');
    window.history.replaceState({}, '', '/login');
  }, [currentPage, user.isLoggedIn, currentMatchId]);

  // Navigation handlers
  const navigateTo = (pageId, ticketPayload = null) => {
    const nextPage = pageId === 'marketplace' ? 'matches' : pageId;
    const checkoutMatchId = nextPage === 'checkout'
      ? ticketPayload?.matchId || currentMatchId
      : null;

    if (protectedPages.includes(nextPage) && !user.isLoggedIn) {
      const intendedPath = pathForPage(nextPage, ticketPayload);
      window.localStorage.setItem('greenticket-auth-intended-path-v1', intendedPath);
      pushAppPath('/login', () => setCurrentPage('login'));
      return;
    }

    if (ticketPayload) {
      setSelectedTicket(ticketPayload);
      if (nextPage === 'match-detail' && ticketPayload.id) setCurrentMatchId(ticketPayload.id);
      if (nextPage === 'checkout') {
        const checkoutPayload = {
          ...ticketPayload,
          listingId: ticketPayload.listingId || ticketPayload.id,
          matchId: checkoutMatchId,
        };
        setCurrentMatchId(checkoutMatchId);
        setCheckoutTicket(checkoutPayload);
        window.localStorage.setItem('greenticket-checkout-ticket', JSON.stringify(checkoutPayload));
      }
    }
    const resolvedPage = nextPage === 'match-detail' && ticketPayload?.id && !getEventById(ticketPayload.id) ? '404' : nextPage;
    const nextPath = pathForPage(nextPage, ticketPayload);
    if (nextPage === 'landing' || nextPage === 'matches' || nextPage === 'match-detail' || nextPage === 'sell' || nextPage === 'checkout' || nextPage === 'stubs' || nextPage === 'dashboard' || nextPage === 'profile' || nextPage === 'settings' || nextPage === 'review' || nextPage === 'support' || nextPage === 'login' || nextPage === 'auth' || nextPage === 'register' || nextPage === 'forgot-password') {
      pushAppPath(nextPath, () => setCurrentPage(resolvedPage));
    } else {
      setCurrentPage(resolvedPage);
    }
  };

  const navigateBack = (fallbackPage = 'dashboard') => {
    if (internalHistoryDepth > 0) {
      window.history.back();
      return;
    }
    navigateTo(fallbackPage);
  };

  const submitGlobalSearch = (rawQuery = '') => {
    const query = String(rawQuery).trim();
    const nextPath = query ? `/events?q=${encodeURIComponent(query)}` : '/events';
    pushAppPath(nextPath, () => setCurrentPage('matches'));
  };

  const completeAuth = (profile) => {
    const session = {
      name: profile.name,
      email: profile.email,
      isLoggedIn: true,
      prototype: true,
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem('greenticket-auth-session-v1', JSON.stringify(session));
    setUser(session);
    const intendedPath = window.localStorage.getItem('greenticket-auth-intended-path-v1') || '/my-tickets';
    window.localStorage.removeItem('greenticket-auth-intended-path-v1');
    saveScrollPosition();
    window.history.pushState({}, '', intendedPath);
    currentLocationRef.current = locationKey();
    queueScrollForPath(currentLocationRef.current);
    setInternalHistoryDepth((current) => current + 1);
    if (intendedPath === '/sell') setCurrentPage('sell');
    else if (intendedPath === '/dashboard') setCurrentPage('dashboard');
    else if (intendedPath === '/profile') setCurrentPage('profile');
    else if (intendedPath === '/settings') setCurrentPage('settings');
    else if (intendedPath === '/review') setCurrentPage('review');
    else if (intendedPath === '/support') setCurrentPage('support');
    else if (intendedPath === '/my-tickets') setCurrentPage('stubs');
    else if (intendedPath.startsWith('/checkout/')) {
      const checkout = intendedPath.match(/^\/checkout\/([^/]+)/);
      if (checkout) setCurrentMatchId(checkout[1]);
      setCheckoutTicket(readStoredCheckoutTicket());
      setCurrentPage('checkout');
    } else if (intendedPath.startsWith('/events/') || intendedPath.startsWith('/matches/')) {
      const event = intendedPath.match(/^\/(?:events|matches)\/([^/]+)/);
      if (event) setCurrentMatchId(event[1]);
      setCurrentPage('match-detail');
    } else if (intendedPath === '/events' || intendedPath === '/matches') setCurrentPage('matches');
    else setCurrentPage('stubs');
  };

  const logout = () => {
    window.localStorage.removeItem('greenticket-auth-session-v1');
    setUser({ name: '', email: '', isLoggedIn: false });
    pushAppPath('/', () => setCurrentPage('landing'));
  };

  const commonNavProps = {
    user,
    onNavigateToLanding: () => navigateTo('landing'),
    onNavigateToMarketplace: () => navigateTo('matches'),
    onNavigateToEvents: () => navigateTo('matches'),
    onNavigateToSell: () => navigateTo('sell'),
    onNavigateToStubs: () => navigateTo('stubs'),
    onNavigateToProfile: () => navigateTo('profile'),
    onNavigateToDashboard: () => navigateTo('dashboard'),
    onNavigateToSettings: () => navigateTo('settings'),
    onNavigateToReview: () => navigateTo('review'),
    onNavigateToSupport: () => navigateTo('support'),
    onNavigateToCategories: () => {
      pushAppPath('/events#categories', () => setCurrentPage('matches'));
    },
    onNavigateBack: navigateBack,
    onSearchSubmit: submitGlobalSearch,
    onNavigateToAuth: () => navigateTo('auth'),
    onNavigateToLogin: () => navigateTo('login'),
    onNavigateToRegister: () => navigateTo('register'),
    onLogout: logout,
    onNavigateToDetail: (ticket) => navigateTo('match-detail', ticket),
    onNavigateToCheckout: (ticket) => navigateTo('checkout', ticket),
    onNavigateToConfirmation: (order) => {
      if (order) setOrderData(order);
      navigateTo('confirmation');
    },
  };

  return (
    <div className="relative min-h-screen bg-[#030712] text-white font-sans selection:bg-[#10B981] selection:text-[#030712]">
      {/* Render Active View */}
      {currentPage === 'landing' && <LandingPage {...commonNavProps} />}
      {(currentPage === 'matches' || currentPage === 'marketplace') && <MarketplacePage {...commonNavProps} />}
      {currentPage === 'match-detail' && (
        <MatchDetailsPage
          matchId={currentMatchId}
          {...commonNavProps}
        />
      )}

      {currentPage === 'checkout' && <CheckoutPage ticket={checkoutTicket?.matchId === currentMatchId ? checkoutTicket : null} {...commonNavProps} />}
      {currentPage === 'confirmation' && <OrderConfirmationPage order={orderData} ticket={selectedTicket} {...commonNavProps} />}
      {currentPage === 'stubs' && <MyStubsPage {...commonNavProps} />}
      {currentPage === 'sell' && <SellPage {...commonNavProps} />}
      {currentPage === 'dashboard' && <SellerDashboardPage {...commonNavProps} />}
      {currentPage === 'profile' && <SellerProfilePage {...commonNavProps} />}
      {currentPage === 'settings' && <AccountSettingsPage {...commonNavProps} />}
      {currentPage === 'review' && <ReviewPage {...commonNavProps} />}
      {currentPage === 'support' && <SupportPage {...commonNavProps} />}
      {(currentPage === 'auth' || currentPage === 'login' || currentPage === 'register') && (
        <AuthPage
          {...commonNavProps}
          mode={currentPage === 'register' ? 'register' : 'login'}
          onAuthenticated={completeAuth}
          onNavigateToForgotPassword={() => navigateTo('forgot-password')}
        />
      )}
      {currentPage === 'forgot-password' && <ForgotPasswordPage {...commonNavProps} />}
      {currentPage === '404' && <NotFoundPage {...commonNavProps} />}
    </div>
  );
}
