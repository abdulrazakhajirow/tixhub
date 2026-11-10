import { prototypeEvents, getEventById } from './events';
import { prototypeListings } from './matchDetails';

export const prototypeSellers = [
  {
    id: 'seller-ar',
    displayName: 'Alya Rahman',
    initials: 'AR',
    identityStatus: 'Identity checked',
    trustExplanation: 'Prototype identity review completed for marketplace display. This is simulated data for the frontend prototype.',
    rating: 4.9,
    reviewCount: 42,
    completedSales: 184,
    memberSince: '2024',
    responseLabel: 'Usually responds within 2 hours',
    reviews: [
      { id: 'rev-ar-1', buyer: 'Verified buyer', rating: 5, date: '2 days ago', text: 'Seat details matched the listing and the transfer status was clear throughout checkout.' },
      { id: 'rev-ar-2', buyer: 'Verified buyer', rating: 5, date: '3 weeks ago', text: 'Fast prototype transfer confirmation and accurate section information.' },
    ],
  },
  {
    id: 'seller-nm',
    displayName: 'Noura Mansour',
    initials: 'NM',
    identityStatus: 'Identity checked',
    trustExplanation: 'Prototype seller identity and listing history are shown for buyer comparison only.',
    rating: 4.7,
    reviewCount: 18,
    completedSales: 91,
    memberSince: '2025',
    responseLabel: 'Responsive seller',
    reviews: [
      { id: 'rev-nm-1', buyer: 'Verified buyer', rating: 5, date: '1 week ago', text: 'Clear ticket location and fair total price.' },
    ],
  },
  {
    id: 'seller-ks',
    displayName: 'Khalid Saleh',
    initials: 'KS',
    identityStatus: 'Identity checked',
    trustExplanation: 'Prototype identity and reputation signals are simulated marketplace information.',
    rating: 5,
    reviewCount: 57,
    completedSales: 242,
    memberSince: '2023',
    responseLabel: 'High-activity seller',
    reviews: [
      { id: 'rev-ks-1', buyer: 'Verified buyer', rating: 5, date: '4 days ago', text: 'Premium view was exactly as described and the seller status was easy to verify.' },
      { id: 'rev-ks-2', buyer: 'Verified buyer', rating: 5, date: '1 month ago', text: 'Smooth transaction and strong communication before checkout.' },
    ],
  },
  {
    id: 'seller-fh',
    displayName: 'Fahad Hadi',
    initials: 'FH',
    identityStatus: 'Identity checked',
    trustExplanation: 'Prototype trust data indicates previous successful marketplace activity.',
    rating: 4.5,
    reviewCount: 9,
    completedSales: 64,
    memberSince: '2025',
    responseLabel: 'Seller confirms transfer',
    reviews: [],
  },
  {
    id: 'seller-ma',
    displayName: 'Maha Alari',
    initials: 'MA',
    identityStatus: 'Identity checked',
    trustExplanation: 'Prototype identity status is shown to help buyers compare resale listings.',
    rating: 4.6,
    reviewCount: 14,
    completedSales: 117,
    memberSince: '2024',
    responseLabel: 'Group tickets specialist',
    reviews: [
      { id: 'rev-ma-1', buyer: 'Verified buyer', rating: 4, date: '2 weeks ago', text: 'Good group-seat listing with clear fee breakdown.' },
    ],
  },
  {
    id: 'seller-ya',
    displayName: 'Yousef Alami',
    initials: 'YA',
    identityStatus: 'Identity checked',
    trustExplanation: 'Prototype trust indicators are based on simulated marketplace history.',
    rating: 4.8,
    reviewCount: 31,
    completedSales: 156,
    memberSince: '2024',
    responseLabel: 'Close-view listings',
    reviews: [
      { id: 'rev-ya-1', buyer: 'Verified buyer', rating: 5, date: '6 days ago', text: 'Excellent close-view seats and clear seller profile.' },
    ],
  },
  {
    id: 'seller-bi',
    displayName: 'Badr Ibrahim',
    initials: 'BI',
    identityStatus: 'Identity checked',
    trustExplanation: 'Prototype identity status is available with limited recent buyer-review history.',
    rating: 4.2,
    reviewCount: 0,
    completedSales: 48,
    memberSince: '2025',
    responseLabel: 'Limited recent activity',
    reviews: [],
  },
  {
    id: 'seller-current',
    displayName: 'Noura Almasri',
    initials: 'NA',
    identityStatus: 'Private account seller identity',
    trustExplanation: 'This is the signed-in prototype account public seller preview. Private contact and settings details are not shown.',
    rating: 4.8,
    reviewCount: 3,
    completedSales: 128,
    memberSince: '2024',
    responseLabel: 'Prototype account seller',
    reviews: [
      { id: 'rev-current-1', buyer: 'Verified buyer', rating: 5, date: '2 days ago', text: 'Fast transfer and accurate ticket description.' },
      { id: 'rev-current-2', buyer: 'Verified buyer', rating: 5, date: '1 week ago', text: 'Clear communication and transparent price.' },
    ],
  },
  {
    id: 'seller-new',
    displayName: 'Dana Riyadh',
    initials: 'DR',
    identityStatus: 'New seller',
    trustExplanation: 'Prototype seller exists but does not yet have verified buyer reviews.',
    rating: null,
    reviewCount: 0,
    completedSales: 0,
    memberSince: '2026',
    responseLabel: 'New marketplace seller',
    reviews: [],
  },
];

// "seller-current" means the signed-in user's own public seller profile.
function resolveSellerId(sellerId) {
  if (sellerId !== 'seller-current') return sellerId;
  try {
    const session = JSON.parse(window.localStorage.getItem('greenticket-auth-session-v1') || 'null');
    return session?.sellerId || sellerId;
  } catch {
    return sellerId;
  }
}

export function getSellerById(sellerId) {
  const id = resolveSellerId(sellerId);
  return prototypeSellers.find((seller) => seller.id === id) || null;
}

export function getSellerForListing(listing = {}) {
  return getSellerById(listing.sellerId) || prototypeSellers.find((seller) => seller.initials === listing.sellerInitials) || null;
}

export function getActiveListingsForSeller(sellerId) {
  const seller = getSellerById(sellerId);
  if (Array.isArray(seller?.activeListings)) return seller.activeListings;
  const primaryEvent = prototypeEvents[0];
  return prototypeListings
    .filter((listing) => listing.sellerId === sellerId)
    .map((listing) => ({
      ...listing,
      eventId: primaryEvent.id,
      eventTitle: primaryEvent.title,
      date: `${primaryEvent.date} · ${primaryEvent.kickoff}`,
      venue: `${primaryEvent.venueName}, ${primaryEvent.city}`,
    }));
}

export function getSellerListingContext(listingId, eventId = 'RF-JW-1024') {
  const event = getEventById(eventId) || prototypeEvents[0];
  const listing = prototypeListings.find((item) => item.id === listingId);
  if (!listing) return null;
  return {
    event,
    listing,
    seller: getSellerForListing(listing),
  };
}
