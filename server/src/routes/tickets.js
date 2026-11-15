const express = require('express');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { Op } = require('sequelize');
const { Event, Ticket, SellerProfile } = require('../models');
const { requireAuth } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { eventMarketStats, marketFee, resaleCap } = require('../services/marketStats');
const { serializeListing, serializeMyListing, serializeEvent } = require('../services/serializers');
const { queueEmail } = require('../services/email');

const router = express.Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: path.resolve(__dirname, '../../uploads'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype);
    cb(ok ? null : new ApiError(400, 'Ticket file must be a PDF, JPG or PNG.'), ok);
  },
});

function newReference(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;
}

// FR2: GET /api/tickets?event=&city=&date=&maxPrice=&category=
router.get('/', asyncHandler(async (req, res) => {
  const eventWhere = {};
  if (req.query.city) eventWhere.city = { [Op.iLike]: req.query.city };
  if (req.query.date) eventWhere.eventDate = req.query.date;
  if (req.query.category) eventWhere.category = req.query.category;
  if (req.query.event) {
    eventWhere[Op.or] = [{ id: req.query.event }, { title: { [Op.iLike]: `%${req.query.event}%` } }];
  }
  const where = { status: 'Active' };
  if (req.query.maxPrice) where.price = { [Op.lte]: Number(req.query.maxPrice) };

  const tickets = await Ticket.findAll({
    where,
    include: [
      { model: Event, as: 'event', where: eventWhere },
      { model: SellerProfile, as: 'seller' },
    ],
    order: [['price', 'ASC']],
    limit: 200,
  });
  res.json({
    listings: tickets.map((ticket) => ({ ...serializeListing(ticket), eventTitle: ticket.event.title, city: ticket.event.city, eventDate: ticket.event.eventDate })),
  });
}));

// The signed-in user's own listings ("My Listings").
router.get('/mine', requireAuth, asyncHandler(async (req, res) => {
  const tickets = await Ticket.findAll({
    where: { sellerProfileId: req.sellerProfile.id },
    include: [{ model: Event, as: 'event' }],
    order: [['createdAt', 'DESC']],
  });
  res.json({ listings: tickets.map(serializeMyListing) });
}));

// FR3: POST /api/tickets  (multipart/form-data; optional "ticketFile")
router.post('/', requireAuth, upload.single('ticketFile'), asyncHandler(async (req, res) => {
  const body = req.body;
  const quantity = Number(body.quantity);
  const price = Math.round(Number(body.price));
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 8) throw new ApiError(400, 'Enter 1 to 8 tickets.');
  if (!Number.isFinite(price) || price <= 0) throw new ApiError(400, 'Enter a valid SAR price.');

  // Use an existing event, or create one from the details the seller typed in.
  let event = body.eventId ? await Event.findByPk(body.eventId) : null;
  if (!event) {
    const required = ['title', 'eventDate', 'venueName', 'city'];
    const missing = required.filter((key) => !String(body[key] || '').trim());
    if (missing.length) throw new ApiError(400, `Missing event details: ${missing.join(', ')}.`);
    const faceValue = Math.round(Number(body.originalPrice));
    if (!Number.isFinite(faceValue) || faceValue <= 0) throw new ApiError(400, 'Enter the original (face value) ticket price for a new event.');
    event = await Event.create({
      id: newReference('EVT'),
      title: String(body.title).trim(),
      category: body.category || 'Sports',
      type: body.type || '',
      competition: body.competition || '',
      eventDate: body.eventDate,
      kickoff: body.kickoff || '',
      venueName: String(body.venueName).trim(),
      city: String(body.city).trim(),
      country: body.country || 'Saudi Arabia',
      faceValue,
    });
  }

  const cap = resaleCap(event.faceValue);
  if (price > cap) {
    throw new ApiError(400, `Your asking price of SAR ${price} exceeds the permitted maximum of SAR ${cap} (face value + 30%).`);
  }

  const seats = [body.seatStart, body.seatEnd].filter((value) => String(value || '').trim()).join('-');
  let location = {};
  try { location = body.location ? JSON.parse(body.location) : {}; } catch { location = {}; }

  const ticket = await Ticket.create({
    id: newReference('TXH-LIST'),
    eventId: event.id,
    sellerProfileId: req.sellerProfile.id,
    stand: body.stand || '',
    section: body.section || '',
    row: body.row || '',
    seats,
    quantity,
    view: body.view || 'Seller listing',
    viewScore: 75,
    transferType: body.transferType || 'Mobile transfer',
    faceValue: Number(body.originalPrice) || event.faceValue,
    price,
    fee: marketFee(price),
    // Automated checks passed (valid event, price cap, quantity, file type), so the listing goes live.
    status: 'Active',
    ticketFile: req.file ? req.file.filename : null,
    location: { ...location, display: body.locationDisplay || location.display },
  });

  const full = await Ticket.findByPk(ticket.id, { include: [{ model: Event, as: 'event' }, { model: SellerProfile, as: 'seller' }] });
  queueEmail(req.user, 'listingLive', { reference: ticket.id, event: event.title, price, cap });
  res.status(201).json({
    listing: serializeMyListing(full),
    publicListing: serializeListing(full),
    event: serializeEvent(event, await eventMarketStats(event)),
  });
}));

// Seller withdraws one of their own listings.
router.patch('/:id/withdraw', requireAuth, asyncHandler(async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.id, { include: [{ model: Event, as: 'event' }] });
  if (!ticket || ticket.sellerProfileId !== req.sellerProfile.id) throw new ApiError(404, 'Listing not found.');
  if (!['Active', 'Submitted for review'].includes(ticket.status)) throw new ApiError(400, `A ${ticket.status.toLowerCase()} listing cannot be withdrawn.`);
  ticket.status = 'Withdrawn';
  await ticket.save();
  res.json({ listing: serializeMyListing(ticket) });
}));

module.exports = router;
