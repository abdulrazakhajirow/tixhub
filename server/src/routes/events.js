const express = require('express');
const { Op } = require('sequelize');
const { Event, Ticket, SellerProfile } = require('../models');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { eventMarketStats } = require('../services/marketStats');
const { serializeEvent, serializeListing } = require('../services/serializers');

const router = express.Router();

async function findEvent(idOrAlias) {
  const event = await Event.findOne({
    where: { [Op.or]: [{ id: idOrAlias }, { aliases: { [Op.contains]: [idOrAlias] } }] },
  });
  if (!event) throw new ApiError(404, 'Event not found.');
  return event;
}

// GET /api/events?q=&category=&city=  (upcoming events with live demand + price data)
router.get('/', asyncHandler(async (req, res) => {
  const where = { eventDate: { [Op.gte]: new Date().toISOString().slice(0, 10) } };
  if (req.query.category) where.category = req.query.category;
  if (req.query.city) where.city = { [Op.iLike]: req.query.city };
  if (req.query.q) {
    const like = { [Op.iLike]: `%${req.query.q}%` };
    where[Op.or] = [{ title: like }, { venueName: like }, { city: like }, { type: like }];
  }
  if (req.query.includePast === 'true') delete where.eventDate;

  const events = await Event.findAll({ where, order: [['eventDate', 'ASC'], ['kickoff', 'ASC']] });
  const result = await Promise.all(events.map(async (event) => serializeEvent(event, await eventMarketStats(event))));
  res.json({ events: result });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const event = await findEvent(req.params.id);
  res.json({ event: serializeEvent(event, await eventMarketStats(event)) });
}));

// GET /api/events/:id/tickets  (active listings for one event, each with seller Trust Score)
router.get('/:id/tickets', asyncHandler(async (req, res) => {
  const event = await findEvent(req.params.id);
  const tickets = await Ticket.findAll({
    where: { eventId: event.id, status: 'Active' },
    include: [{ model: SellerProfile, as: 'seller' }],
    order: [['price', 'ASC']],
  });
  res.json({ eventId: event.id, listings: tickets.map(serializeListing) });
}));

// FR5: GET /api/events/:id/demand
router.get('/:id/demand', asyncHandler(async (req, res) => {
  const stats = await eventMarketStats(await findEvent(req.params.id));
  res.json({
    eventId: stats.eventId,
    demand: stats.demand,
    ratio: stats.demandRatio,
    recentSales: stats.recentSales,
    activeListings: stats.activeListings,
    rule: 'ratio = tickets sold in last 7 days / active listings; High >= 1.0, Medium >= 0.4, else Low',
  });
}));

// FR4: GET /api/events/:id/price-suggestion
router.get('/:id/price-suggestion', asyncHandler(async (req, res) => {
  const stats = await eventMarketStats(await findEvent(req.params.id));
  res.json({ eventId: stats.eventId, demand: stats.demand, ...stats.priceSuggestion });
}));

module.exports = { router, findEvent };
