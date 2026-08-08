import React, { useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './components/auth/AuthPage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';
import MarketplacePage from './components/marketplace/MarketplacePage';
import MatchDetailsPage from './components/matches/MatchDetailsPage';
import EventsPage from './components/events/EventsPage';
import TicketDetailPage from './components/detail/TicketDetailPage';
import CheckoutPage from './components/checkout/CheckoutPage';
import OrderConfirmationPage from './components/confirmation/OrderConfirmationPage';
import SellPage from './components/sell/SellPage';
import SellerDashboardPage from './components/dashboard/SellerDashboardPage';
import ReviewPage from './components/review/ReviewPage';
import MyStubsPage from './components/stubs/MyStubsPage';
import SellerProfilePage from './components/profile/SellerProfilePage';
import AccountSettingsPage from './components/settings/AccountSettingsPage';
import NotFoundPage from './components/common/NotFoundPage';

export default function App() {
  const pageFromPath = () => {
    if (window.location.pathname.startsWith('/matches/')) return 'match-detail';
    if (window.location.pathname === '/matches') return 'matches';
    if (window.location.pathname === '/sell') return 'sell';
    return 'landing';
  };

  const [currentPage, setCurrentPage] = useState(pageFromPath);
  const [currentMatchId, setCurrentMatchId] = useState(() => {
    const match = window.location.pathname.match(/^\/matches\/([^/]+)/);
    return match?.[1] || 'RF-JW-1024';
  });

  useEffect(() => {
    const syncPageFromPath = () => {
      const match = window.location.pathname.match(/^\/matches\/([^/]+)/);
      if (match) {
        setCurrentMatchId(match[1]);
        setCurrentPage('match-detail');
        return;
      }
      setCurrentPage(pageFromPath());
    };

    window.addEventListener('popstate', syncPageFromPath);
    return () => window.removeEventListener('popstate', syncPageFromPath);
  }, []);

  // Shared Global Application State
  const [selectedTicket, setSelectedTicket] = useState({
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
  });

  const [orderData, setOrderData] = useState({
    orderId: 'GTH-8849-WEM',
    ticketCode: 'GTH-8849-WEM-A2-45',
    totalAmount: '1,295 SAR',
    date: 'Jul 30, 2026',
  });

  const [user] = useState({
    name: 'Alex Rivera',
    email: 'alex.rivera@example.sa',
    isLoggedIn: true,
  });

  // Navigation handlers
  const navigateTo = (pageId, ticketPayload = null) => {
    if (ticketPayload) {
      setSelectedTicket(ticketPayload);
      if (ticketPayload.id) setCurrentMatchId(ticketPayload.id);
    }
      const nextPage = pageId === 'marketplace' ? 'matches' : pageId;
    setCurrentPage(nextPage);
    const nextPath = nextPage === 'matches'
      ? '/matches'
      : nextPage === 'match-detail'
        ? `/matches/${ticketPayload?.id || currentMatchId}`
        : nextPage === 'sell'
          ? '/sell'
        : '/';
    if (nextPage === 'landing' || nextPage === 'matches' || nextPage === 'match-detail' || nextPage === 'sell') {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    onNavigateToAuth: () => navigateTo('auth'),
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
      {currentPage === 'events' && <EventsPage {...commonNavProps} />}
      {currentPage === 'detail' && <TicketDetailPage ticket={selectedTicket} {...commonNavProps} />}
      {currentPage === 'checkout' && <CheckoutPage ticket={selectedTicket} {...commonNavProps} />}
      {currentPage === 'confirmation' && <OrderConfirmationPage order={orderData} ticket={selectedTicket} {...commonNavProps} />}
      {currentPage === 'stubs' && <MyStubsPage {...commonNavProps} />}
      {currentPage === 'sell' && <SellPage {...commonNavProps} />}
      {currentPage === 'dashboard' && <SellerDashboardPage {...commonNavProps} />}
      {currentPage === 'profile' && <SellerProfilePage {...commonNavProps} />}
      {currentPage === 'settings' && <AccountSettingsPage {...commonNavProps} />}
      {currentPage === 'review' && <ReviewPage {...commonNavProps} />}
      {currentPage === 'auth' && (
        <AuthPage
          {...commonNavProps}
          onNavigateToForgotPassword={() => navigateTo('forgot-password')}
        />
      )}
      {currentPage === 'forgot-password' && <ForgotPasswordPage {...commonNavProps} />}
      {currentPage === '404' && <NotFoundPage {...commonNavProps} />}
    </div>
  );
}
