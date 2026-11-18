import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import LandingPage from './features/home/LandingPage';
import AuthPage from './features/auth/AuthPage';
import ForgotPasswordPage from './features/auth/ForgotPasswordPage';
import MarketplacePage from './features/events/MarketplacePage';
import EventDetailsPage from './features/events/EventDetailsPage';

import CheckoutPage from './features/checkout/CheckoutPage';
import OrderConfirmationPage from './features/checkout/OrderConfirmationPage';
import SellPage from './features/selling/SellPage';
import SellingDashboardPage from './features/account/SellingDashboardPage';
import ReviewPage from './features/support/ReviewPage';
import MyTicketsPage from './features/tickets/MyTicketsPage';
import ProfilePage from './features/account/ProfilePage';
import AccountSettingsPage from './features/account/AccountSettingsPage';
import NotFoundPage from './components/common/NotFoundPage';
import SupportPage from './features/support/SupportPage';
import FeedbackPage from './features/feedback/FeedbackPage';
import SellersPage from './features/sellers/SellersPage';
import { MessageSquareHeart } from 'lucide-react';
import SellerProfilePage from './features/sellers/SellerProfilePage';
import { getEventById } from './data/events';
import { refreshSellers } from './api/catalog';
import { pageFromPath, pages, pathForPage, protectedPages, routeEventId, routeSellerId } from './app/routes';
import { readJson, readText, removeItem, storageKeys, writeJson, writeText } from './storage/prototypeStorage';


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

function readStoredCheckoutTicket() {
  return readJson(storageKeys.checkoutTicket, null);
}

function readPrototypeSession() {
  const session = readJson(storageKeys.authSession, null);
  if (!session?.isLoggedIn || !session?.email || !session?.name || !session?.token) return null;
  return session;
}

export default function App() {
  const locationKey = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

  const [currentPage, setCurrentPage] = useState(() => pageFromPath());
  const [internalHistoryDepth, setInternalHistoryDepth] = useState(0);
  const [currentMatchId, setCurrentMatchId] = useState(() => routeEventId());
  const [currentSellerId, setCurrentSellerId] = useState(() => routeSellerId());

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
      const seller = window.location.pathname.match(/^\/sellers\/([^/]+)/);
      if (seller) {
        setCurrentSellerId(seller[1]);
        setCurrentPage(pages.sellerProfile);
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
  }, [currentPage, currentMatchId, currentSellerId]);

  // Shared Global Application State
  const [selectedTicket, setSelectedTicket] = useState(readStoredCheckoutTicket() || defaultTicket);
  const [checkoutTicket, setCheckoutTicket] = useState(readStoredCheckoutTicket);

  const [orderData, setOrderData] = useState({
    orderId: 'TXH-CONF-8849',
    ticketCode: 'TXH-CONF-8849-A2-45',
    totalAmount: '1,295 SAR',
    date: 'Jul 30, 2026',
  });

  const [user, setUser] = useState(() => readPrototypeSession() || { name: '', email: '', isLoggedIn: false });

  useEffect(() => {
    if (!protectedPages.includes(currentPage) || user.isLoggedIn || readPrototypeSession()) return;
    writeText(storageKeys.authIntendedPath, pathForPage(currentPage, null, currentMatchId));
    setCurrentPage(pages.login);
    window.history.replaceState({}, '', '/login');
  }, [currentPage, user.isLoggedIn, currentMatchId]);

  // Navigation handlers
  const navigateTo = (pageId, ticketPayload = null) => {
    const nextPage = pageId === 'marketplace' ? 'matches' : pageId;
    const checkoutMatchId = nextPage === 'checkout'
      ? ticketPayload?.matchId || currentMatchId
      : null;

    if (protectedPages.includes(nextPage) && !user.isLoggedIn) {
      const intendedPath = pathForPage(nextPage, ticketPayload, currentMatchId);
      writeText(storageKeys.authIntendedPath, intendedPath);
      pushAppPath('/login', () => setCurrentPage(pages.login));
      return;
    }

    if (ticketPayload) {
      setSelectedTicket(ticketPayload);
      if (nextPage === 'match-detail' && ticketPayload.id) setCurrentMatchId(ticketPayload.id);
      if (nextPage === pages.sellerProfile && (ticketPayload.sellerId || ticketPayload.id)) setCurrentSellerId(ticketPayload.sellerId || ticketPayload.id);
      if (nextPage === 'checkout') {
        const checkoutPayload = {
          ...ticketPayload,
          listingId: ticketPayload.listingId || ticketPayload.id,
          matchId: checkoutMatchId,
        };
        setCurrentMatchId(checkoutMatchId);
        setCheckoutTicket(checkoutPayload);
        writeJson(storageKeys.checkoutTicket, checkoutPayload);
      }
    }
    const resolvedPage = nextPage === 'match-detail' && ticketPayload?.id && !getEventById(ticketPayload.id) ? '404' : nextPage;
    const nextPath = pathForPage(nextPage, ticketPayload, currentMatchId);
    if (nextPage === 'landing' || nextPage === 'matches' || nextPage === 'match-detail' || nextPage === 'sell' || nextPage === 'checkout' || nextPage === 'stubs' || nextPage === 'dashboard' || nextPage === 'profile' || nextPage === 'settings' || nextPage === 'review' || nextPage === 'support' || nextPage === pages.feedback || nextPage === pages.sellers || nextPage === pages.sellerProfile || nextPage === 'login' || nextPage === 'auth' || nextPage === 'register' || nextPage === 'forgot-password') {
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

  const navigateToPath = (path) => {
    const safePath = String(path || '/events');
    const safePathname = safePath.split('?')[0].split('#')[0];
    if (!safePath.startsWith('/') || safePath.startsWith('//') || safePath.includes('://')) {
      navigateTo('matches');
      return;
    }
    saveScrollPosition();
    window.history.pushState({}, '', safePath);
    currentLocationRef.current = locationKey();
    queueScrollForPath(currentLocationRef.current);
    setInternalHistoryDepth((current) => current + 1);

    const sellerId = routeSellerId(safePathname);
    if (sellerId) {
      setCurrentSellerId(sellerId);
      setCurrentPage(pages.sellerProfile);
      return;
    }
    const eventId = routeEventId(safePathname);
    if (safePathname.startsWith('/events/') || safePathname.startsWith('/matches/')) {
      setCurrentMatchId(eventId);
      setCurrentPage(getEventById(eventId) ? pages.matchDetail : pages.notFound);
      return;
    }
    if (safePathname.startsWith('/checkout/')) {
      setCurrentMatchId(eventId);
      setCheckoutTicket(readStoredCheckoutTicket());
      setCurrentPage(pages.checkout);
      return;
    }
    setCurrentPage(pageFromPath(safePathname));
  };

  const completeAuth = (profile) => {
    const session = {
      name: profile.name,
      email: profile.email,
      token: profile.token,
      sellerId: profile.sellerId,
      isLoggedIn: true,
      createdAt: new Date().toISOString(),
    };
    writeJson(storageKeys.authSession, session);
    setUser(session);
    refreshSellers();
    const nextPath = readText(storageKeys.authIntendedPath, '/my-tickets');
    const nextPathname = nextPath.split('?')[0].split('#')[0];
    removeItem(storageKeys.authIntendedPath);
    saveScrollPosition();
    window.history.pushState({}, '', nextPath);
    currentLocationRef.current = locationKey();
    queueScrollForPath(currentLocationRef.current);
    setInternalHistoryDepth((current) => current + 1);
    if (nextPathname === '/sell') setCurrentPage('sell');
    else if (nextPathname === '/dashboard') setCurrentPage('dashboard');
    else if (nextPathname === '/profile') setCurrentPage('profile');
    else if (nextPathname === '/settings') setCurrentPage('settings');
    else if (nextPathname === '/review') setCurrentPage('review');
    else if (nextPathname === '/support') setCurrentPage('support');
    else if (nextPathname.startsWith('/sellers/')) {
      const seller = nextPathname.match(/^\/sellers\/([^/?]+)/);
      if (seller) setCurrentSellerId(seller[1]);
      setCurrentPage(pages.sellerProfile);
    }
    else if (nextPathname === '/my-tickets') setCurrentPage('stubs');
    else if (nextPathname.startsWith('/checkout/')) {
      const checkout = nextPathname.match(/^\/checkout\/([^/]+)/);
      if (checkout) setCurrentMatchId(checkout[1]);
      setCheckoutTicket(readStoredCheckoutTicket());
      setCurrentPage('checkout');
    } else if (nextPathname.startsWith('/events/') || nextPathname.startsWith('/matches/')) {
      const event = nextPathname.match(/^\/(?:events|matches)\/([^/]+)/);
      if (event) setCurrentMatchId(event[1]);
      setCurrentPage('match-detail');
    } else if (nextPathname === '/events' || nextPathname === '/matches') setCurrentPage('matches');
    else setCurrentPage('stubs');
  };

  const logout = () => {
    removeItem(storageKeys.authSession);
    setUser({ name: '', email: '', isLoggedIn: false });
    pushAppPath('/', () => setCurrentPage('landing'));
  };

  // Called by the Settings page after the profile is saved, so the header shows the new name.
  const updateAccount = (account) => {
    setUser((current) => {
      const next = { ...current, name: account.name, email: account.email, avatarUrl: account.avatarUrl };
      writeJson(storageKeys.authSession, next);
      return next;
    });
    refreshSellers();
  };

  const commonNavProps = {
    user,
    onAccountUpdated: updateAccount,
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
    onNavigateToSellerProfile: (sellerPayload) => navigateTo(pages.sellerProfile, sellerPayload),
    onNavigateToPath: navigateToPath,
    onNavigateToCategories: () => {
      pushAppPath('/events?view=categories', () => setCurrentPage('matches'));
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
        <EventDetailsPage
          matchId={currentMatchId}
          {...commonNavProps}
        />
      )}

      {currentPage === 'checkout' && <CheckoutPage ticket={checkoutTicket?.matchId === currentMatchId ? checkoutTicket : null} {...commonNavProps} />}
      {currentPage === 'confirmation' && <OrderConfirmationPage order={orderData} ticket={selectedTicket} {...commonNavProps} />}
      {currentPage === 'stubs' && <MyTicketsPage {...commonNavProps} />}
      {currentPage === 'sell' && <SellPage {...commonNavProps} />}
      {currentPage === 'dashboard' && <SellingDashboardPage {...commonNavProps} />}
      {currentPage === 'profile' && <ProfilePage {...commonNavProps} />}
      {currentPage === 'settings' && <AccountSettingsPage {...commonNavProps} />}
      {currentPage === 'review' && <ReviewPage {...commonNavProps} />}
      {currentPage === 'support' && <SupportPage {...commonNavProps} />}
      {currentPage === pages.feedback && <FeedbackPage {...commonNavProps} />}
      {currentPage === pages.sellers && <SellersPage {...commonNavProps} />}

      {/* Floating "Give feedback" button for testers (hidden on the feedback and login pages). */}
      {![pages.feedback, pages.login, pages.register, pages.forgotPassword].includes(currentPage) && (
        <button
          type="button"
          onClick={() => navigateTo(pages.feedback)}
          className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#F2B766] px-4 py-3 text-sm font-black text-[#050606] shadow-lg shadow-black/40 hover:brightness-110 md:bottom-6"
        >
          <MessageSquareHeart className="h-4 w-4" />
          Give feedback
        </button>
      )}
      {currentPage === pages.sellerProfile && (
        <SellerProfilePage
          sellerId={currentSellerId}
          returnTo={new URLSearchParams(window.location.search).get('returnTo')}
          {...commonNavProps}
        />
      )}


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
