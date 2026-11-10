// Real-time demand indicator (FR5) and smart price suggestion (FR4).
const { Op } = require('sequelize');
const { Ticket, Order } = require('../models');

const DEMAND_WINDOW_DAYS = 7;
const PRICE_WINDOW_DAYS = 30;
const PRICE_CAP_RATIO = 1.3; // resale price may not exceed face value + 30%
const FEE_RATE = 0.06;

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function marketFee(price) {
  return Math.round(Number(price) * FEE_RATE);
}

function resaleCap(faceValue) {
  return Math.round(Number(faceValue) * PRICE_CAP_RATIO);
}

// Demand level from the sell-through ratio:
//   ratio = tickets sold in the last 7 days / tickets currently listed
//   High >= 1.0, Medium >= 0.4, otherwise Low.
function demandLevel(recentSales, activeListings) {
  const ratio = recentSales / Math.max(activeListings, 1);
  if (ratio >= 1) return { level: 'High', ratio };
  if (ratio >= 0.4) return { level: 'Medium', ratio };
  return { level: 'Low', ratio };
}

async function eventMarketStats(event) {
  const [activeTickets, soldOrders] = await Promise.all([
    Ticket.findAll({ where: { eventId: event.id, status: 'Active' }, attributes: ['price', 'quantity'], raw: true }),
    Order.findAll({
      where: { status: { [Op.ne]: 'cancelled' }, createdAt: { [Op.gte]: daysAgo(PRICE_WINDOW_DAYS) } },
      include: [{ model: Ticket, as: 'ticket', where: { eventId: event.id }, attributes: [] }],
      attributes: ['ticketPrice', 'quantity', 'createdAt'],
      raw: true,
    }),
  ]);

  const demandCutoff = daysAgo(DEMAND_WINDOW_DAYS);
  const recentSales = soldOrders.filter((order) => new Date(order.createdAt) >= demandCutoff).length;
  const demand = demandLevel(recentSales, activeTickets.length);

  const cap = resaleCap(event.faceValue);
  const soldPrices = soldOrders.map((order) => order.ticketPrice);
  const activePrices = activeTickets.map((ticket) => ticket.price);

  // Base price: median of recent sales when there are at least 3,
  // otherwise median of current listings, otherwise face value + 10%.
  let basis = 'recent sales';
  let base = soldPrices.length >= 3 ? median(soldPrices) : null;
  if (base === null && activePrices.length) { base = median(activePrices); basis = 'current listings'; }
  if (base === null) { base = event.faceValue * 1.1; basis = 'face value'; }

  // High demand shifts the range up slightly, low demand shifts it down.
  const demandAdjust = demand.level === 'High' ? 1.03 : demand.level === 'Low' ? 0.97 : 1;
  const suggested = Math.min(Math.round(base * demandAdjust), cap);
  const min = Math.min(Math.round(suggested * 0.95), cap);
  const max = Math.min(Math.round(suggested * 1.05), cap);

  const comparables = [...activePrices].sort((a, b) => Math.abs(a - suggested) - Math.abs(b - suggested)).slice(0, 3).sort((a, b) => a - b);

  return {
    eventId: event.id,
    demand: demand.level,
    demandRatio: Math.round(demand.ratio * 100) / 100,
    recentSales,
    activeListings: activeTickets.length,
    lowestPrice: activePrices.length ? Math.min(...activePrices) : null,
    priceSuggestion: { min, max, suggested, cap, basis, comparables, faceValue: event.faceValue },
  };
}

module.exports = { eventMarketStats, demandLevel, marketFee, resaleCap, median, FEE_RATE, PRICE_CAP_RATIO };
