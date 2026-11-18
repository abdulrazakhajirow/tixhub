import { getEventById } from '../data/events';

export const pages = {
  landing: 'landing',
  matches: 'matches',
  matchDetail: 'match-detail',
  sell: 'sell',
  checkout: 'checkout',
  confirmation: 'confirmation',
  stubs: 'stubs',
  dashboard: 'dashboard',
  profile: 'profile',
  settings: 'settings',
  review: 'review',
  support: 'support',
  feedback: 'feedback',
  sellerProfile: 'seller-profile',
  sellers: 'sellers',
  login: 'login',
  register: 'register',
  forgotPassword: 'forgot-password',
  notFound: '404',
};

export const protectedPages = [
  pages.sell,
  pages.stubs,
  pages.dashboard,
  pages.profile,
  pages.settings,
  pages.review,
];

export function pageFromPath(pathname = window.location.pathname) {
  if (pathname.startsWith('/checkout/')) return pages.checkout;
  if (pathname === '/sellers') return pages.sellers;
  if (pathname.match(/^\/sellers\/([^/]+)/)) return pages.sellerProfile;
  const eventDetail = pathname.match(/^\/events\/([^/]+)/);
  if (eventDetail) return getEventById(eventDetail[1]) ? pages.matchDetail : pages.notFound;
  const legacyDetail = pathname.match(/^\/matches\/([^/]+)/);
  if (legacyDetail) return getEventById(legacyDetail[1]) ? pages.matchDetail : pages.notFound;
  if (pathname === '/events' || pathname === '/matches') return pages.matches;
  if (pathname === '/sell') return pages.sell;
  if (pathname === '/my-tickets') return pages.stubs;
  if (pathname === '/dashboard') return pages.dashboard;
  if (pathname === '/profile') return pages.profile;
  if (pathname === '/settings') return pages.settings;
  if (pathname === '/review') return pages.review;
  if (pathname === '/support') return pages.support;
  if (pathname === '/feedback') return pages.feedback;
  if (pathname === '/login') return pages.login;
  if (pathname === '/register') return pages.register;
  if (pathname === '/forgot-password') return pages.forgotPassword;
  if (pathname === '/') return pages.landing;
  return pages.notFound;
}

export function pathForPage(pageId, ticketPayload = null, fallbackEventId = 'RF-JW-1024') {
  const nextPage = pageId === 'marketplace' ? pages.matches : pageId;
  const checkoutEventId = nextPage === pages.checkout
    ? ticketPayload?.matchId || fallbackEventId
    : null;
  if (nextPage === pages.matches) return '/events';
  if (nextPage === pages.matchDetail) return `/events/${ticketPayload?.id || fallbackEventId}`;
  if (nextPage === pages.sell) return '/sell';
  if (nextPage === pages.stubs) return '/my-tickets';
  if (nextPage === pages.dashboard) return '/dashboard';
  if (nextPage === pages.profile) return '/profile';
  if (nextPage === pages.settings) return '/settings';
  if (nextPage === pages.review) return '/review';
  if (nextPage === pages.support) return '/support';
  if (nextPage === pages.feedback) return '/feedback';
  if (nextPage === pages.sellers) return '/sellers';
  if (nextPage === pages.sellerProfile) return `/sellers/${ticketPayload?.sellerId || ticketPayload?.id || 'seller-current'}${ticketPayload?.returnTo ? `?returnTo=${encodeURIComponent(ticketPayload.returnTo)}` : ''}`;
  if (nextPage === pages.checkout) return `/checkout/${checkoutEventId || fallbackEventId}`;
  if (nextPage === pages.login || nextPage === 'auth') return '/login';
  if (nextPage === pages.register) return '/register';
  if (nextPage === pages.forgotPassword) return '/forgot-password';
  if (nextPage === pages.notFound) return window.location.pathname;
  return '/';
}

export function routeEventId(pathname = window.location.pathname) {
  const checkout = pathname.match(/^\/checkout\/([^/]+)/);
  if (checkout) return checkout[1];
  const event = pathname.match(/^\/events\/([^/]+)/);
  if (event) return event[1];
  const match = pathname.match(/^\/matches\/([^/]+)/);
  return match?.[1] || 'RF-JW-1024';
}

export function routeSellerId(pathname = window.location.pathname) {
  const seller = pathname.match(/^\/sellers\/([^/]+)/);
  return seller?.[1] || '';
}
