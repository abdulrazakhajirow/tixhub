// Convert database rows into the exact shapes the React frontend already uses,
// so existing components work without being rewritten.
const { trustBreakdown } = require('./trustScore');

const PALETTES = {
  Sports: 'from-[#143D36] via-[#1c7458] to-[#101313]',
  Concerts: 'from-[#18233d] via-[#5f3c8f] to-[#101313]',
  Festivals: 'from-[#3d2414] via-[#8f6127] to-[#101313]',
  'Theatre & Comedy': 'from-[#2f1f2d] via-[#724d68] to-[#111313]',
};

function dateParts(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`);
  return {
    dateBlock: date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase(),
    date: date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
  };
}

function symbolFor(title) {
  return String(title).split(/\s+/).filter((word) => /^[A-Za-z]/.test(word) && word.toLowerCase() !== 'vs').slice(0, 2).map((word) => word[0].toUpperCase()).join('') || 'TX';
}

function serializeEvent(event, stats) {
  const e = event.get ? event.get({ plain: true }) : event;
  const meta = e.meta || {};
  const suggestion = stats?.priceSuggestion;
  return {
    id: e.id,
    aliases: e.aliases || [],
    title: e.title,
    category: e.category,
    type: e.type,
    competition: e.competition,
    ...dateParts(e.eventDate),
    isoDate: e.eventDate,
    kickoff: e.kickoff,
    venueName: e.venueName,
    city: e.city,
    country: e.country,
    price: stats?.lowestPrice ?? suggestion?.min ?? e.faceValue,
    listings: stats?.activeListings ?? 0,
    demand: stats?.demand ?? 'Low',
    demandRatio: stats?.demandRatio ?? 0,
    recentSales: stats?.recentSales ?? 0,
    area: e.area,
    palette: meta.palette || PALETTES[e.category] || PALETTES.Sports,
    symbol: meta.symbol || symbolFor(e.title),
    faceValue: e.faceValue,
    marketRange: suggestion ? `SAR ${suggestion.min}-${suggestion.max}` : '',
    suggestedPrice: suggestion?.suggested ?? null,
    resaleCap: suggestion?.cap ?? Math.round(e.faceValue * 1.3),
    comparablePrices: suggestion?.comparables ?? [],
  };
}

function serializeListing(ticket) {
  const t = ticket.get ? ticket.get({ plain: true }) : ticket;
  const seller = t.seller || {};
  return {
    id: t.id,
    eventId: t.eventId,
    stand: t.stand,
    section: t.section,
    row: t.row,
    seats: t.seats,
    quantity: t.quantity,
    view: t.view,
    viewScore: t.viewScore,
    transferType: t.transferType,
    sellerId: seller.publicId,
    sellerInitials: seller.initials,
    identityVerified: Boolean(seller.identityVerified),
    trustScore: seller.trustScore,
    completedTransfers: seller.completedSales,
    price: t.price,
    fee: t.fee,
    buyerProtection: true,
    label: t.label || '',
    status: t.status,
  };
}

function relativeDate(date) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days >= 14 ? 's' : ''} ago`;
  return `${Math.floor(days / 30)} month${days >= 60 ? 's' : ''} ago`;
}

function serializeSeller(profile, { reviews = [], activeListings = [] } = {}) {
  const p = profile.get ? profile.get({ plain: true }) : profile;
  const breakdown = trustBreakdown(p);
  return {
    id: p.publicId,
    displayName: p.displayName,
    initials: p.initials,
    identityStatus: p.identityStatus,
    identityVerified: p.identityVerified,
    trustExplanation: breakdown.isNewSeller
      ? 'This seller is new and does not have enough sales or reviews for a Trust Score yet.'
      : `Trust Score ${breakdown.score}/100 = 50% buyer ratings (${breakdown.ratingScore}) + 30% delivery record (${breakdown.deliveryScore}) + 20% sales experience (${breakdown.experienceScore}).`,
    rating: breakdown.averageRating,
    reviewCount: p.reviewCount,
    completedSales: p.completedSales,
    memberSince: p.memberSince,
    responseLabel: p.responseLabel,
    trustScore: p.trustScore,
    trustBreakdown: breakdown,
    reviews: reviews.map((review) => ({
      id: `rev-${review.id}`,
      buyer: 'Verified buyer',
      rating: review.rating,
      date: relativeDate(review.createdAt),
      text: review.comment || (review.tags || []).join(' · ') || 'Rated this seller.',
      tags: review.tags || [],
    })),
    activeListings,
  };
}

// Order status (database) -> ticket status used by the "My Tickets" page.
const ORDER_STATUS_LABEL = {
  pending: 'Transfer pending',
  confirmed: 'Transfer pending',
  delivered: 'Ready',
  cancelled: 'Past or cancelled',
};

function seatDisplay(ticket) {
  const location = ticket.location || {};
  if (location.display) return location.display;
  return [ticket.stand && `${ticket.stand} Stand ${ticket.section || ''}`.trim(), ticket.row && `Row ${ticket.row}`, ticket.seats && `Seats ${ticket.seats}`].filter(Boolean).join(' · ');
}

function serializeOrder(order) {
  const o = order.get ? order.get({ plain: true }) : order;
  const ticket = o.ticket || {};
  const event = ticket.event || {};
  const seller = ticket.seller || {};
  const parts = event.eventDate ? dateParts(event.eventDate) : { date: '' };
  const eventPassed = event.eventDate && new Date(`${event.eventDate}T23:59:59`) < new Date();
  const status = eventPassed && o.status !== 'delivered' ? 'Past or cancelled' : ORDER_STATUS_LABEL[o.status];
  return {
    id: o.reference,
    orderId: o.id,
    orderStatus: o.status,
    status,
    match: event.title,
    eventId: event.id,
    date: parts.date,
    kickoff: event.kickoff,
    venue: `${event.venueName}, ${event.city}`,
    seat: seatDisplay(ticket),
    locationDisplay: seatDisplay(ticket),
    quantity: o.quantity,
    orderReference: o.reference,
    total: o.total,
    transferMethod: ticket.transferType,
    seller: `${seller.displayName || seller.initials} · Trust ${seller.trustScore ?? 'new'}`,
    sellerId: seller.publicId,
    purchaseDate: new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    breakdown: { ticket: o.ticketPrice, fee: o.fee },
    canConfirmDelivery: o.status === 'confirmed',
    canReview: o.status === 'delivered' && !o.review,
    reviewed: Boolean(o.review),
    nextStep: o.status === 'delivered'
      ? (o.review ? 'Ticket received and seller rated. Thank you for your review.' : 'Ticket received. Rate the seller to help other buyers.')
      : 'Payment confirmed. The seller is transferring your ticket. Confirm here once you receive it.',
  };
}

function serializeMyListing(ticket) {
  const t = ticket.get ? ticket.get({ plain: true }) : ticket;
  const event = t.event || {};
  const parts = event.eventDate ? dateParts(event.eventDate) : { date: '' };
  return {
    id: t.id,
    status: t.status,
    match: event.title,
    eventId: event.id,
    date: `${parts.date} at ${event.kickoff}`,
    venue: `${event.venueName}, ${event.city}`,
    seat: seatDisplay(t),
    quantity: t.quantity,
    askingPrice: t.price,
    proceeds: Math.max(t.price - t.fee, 0),
    reference: t.id,
    lastUpdated: new Date(t.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
}

module.exports = { serializeEvent, serializeListing, serializeSeller, serializeOrder, serializeMyListing, dateParts };
