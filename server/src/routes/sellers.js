const express = require('express');
const { SellerProfile, Review, Ticket, Event } = require('../models');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { trustBreakdown } = require('../services/trustScore');
const { serializeSeller, serializeListing, dateParts } = require('../services/serializers');

const router = express.Router();

async function loadSeller(publicId) {
  const profile = await SellerProfile.findOne({ where: { publicId } });
  if (!profile) throw new ApiError(404, 'Seller not found.');
  return profile;
}

async function sellerDetails(profile) {
  const [reviews, tickets] = await Promise.all([
    Review.findAll({ where: { sellerProfileId: profile.id }, order: [['createdAt', 'DESC']], limit: 10 }),
    Ticket.findAll({ where: { sellerProfileId: profile.id, status: 'Active' }, include: [{ model: Event, as: 'event' }], order: [['createdAt', 'DESC']] }),
  ]);
  const activeListings = tickets.map((ticket) => ({
    ...serializeListing({ ...ticket.get({ plain: true }), seller: profile.get({ plain: true }) }),
    eventId: ticket.event.id,
    eventTitle: ticket.event.title,
    date: `${dateParts(ticket.event.eventDate).date} · ${ticket.event.kickoff}`,
    venue: `${ticket.event.venueName}, ${ticket.event.city}`,
  }));
  return serializeSeller(profile, { reviews, activeListings });
}

// All sellers (used to load the marketplace catalogue in one request).
router.get('/', asyncHandler(async (req, res) => {
  const profiles = await SellerProfile.findAll({ order: [['id', 'ASC']] });
  res.json({ sellers: await Promise.all(profiles.map(sellerDetails)) });
}));

router.get('/:publicId', asyncHandler(async (req, res) => {
  res.json({ seller: await sellerDetails(await loadSeller(req.params.publicId)) });
}));

// FR6: GET /api/sellers/:publicId/trust-score
router.get('/:publicId/trust-score', asyncHandler(async (req, res) => {
  const profile = await loadSeller(req.params.publicId);
  res.json({ sellerId: profile.publicId, trustScore: profile.trustScore, ...trustBreakdown(profile) });
}));

module.exports = router;
