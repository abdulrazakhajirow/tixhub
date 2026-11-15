const express = require('express');
const crypto = require('crypto');
const { sequelize, Order, Ticket, Event, SellerProfile, Review } = require('../models');
const { requireAuth } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { refreshTrustScore } = require('../services/trustScore');
const { serializeOrder } = require('../services/serializers');
const { queueEmail } = require('../services/email');

const router = express.Router();

const orderInclude = [
  { model: Ticket, as: 'ticket', include: [{ model: Event, as: 'event' }, { model: SellerProfile, as: 'seller' }] },
  { model: Review, as: 'review', attributes: ['id', 'rating'] },
];

async function loadOrder(where) {
  return Order.findOne({ where, include: orderInclude });
}

// FR7: POST /api/orders  { ticketId, buyerName, buyerEmail, buyerPhone, cardNumber }
// Activity diagram 3.6.3: order is created as "pending", then "confirmed" once
// the (simulated) payment succeeds, and the ticket is marked "Sold".
router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const { ticketId } = req.body;
  if (!ticketId) throw new ApiError(400, 'Choose a ticket to buy.');
  const cardDigits = String(req.body.cardNumber || '').replace(/\D/g, '');

  const orderId = await sequelize.transaction(async (transaction) => {
    // Row lock stops two buyers purchasing the same listing at the same time.
    const ticket = await Ticket.findByPk(ticketId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!ticket) throw new ApiError(404, 'This listing no longer exists.');
    if (ticket.status !== 'Active') throw new ApiError(409, 'Sorry, this ticket has just been sold or withdrawn. Choose another listing.');
    if (ticket.sellerProfileId === req.sellerProfile.id) throw new ApiError(400, 'You cannot buy your own listing.');

    const order = await Order.create({
      reference: `TXH-CONF-${Math.floor(1000 + Math.random() * 9000)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`,
      buyerId: req.user.id,
      ticketId: ticket.id,
      quantity: ticket.quantity,
      ticketPrice: ticket.price,
      fee: ticket.fee,
      total: ticket.price + ticket.fee,
      status: 'pending',
      buyerName: req.body.buyerName || req.user.fullName,
      buyerEmail: req.body.buyerEmail || req.user.email,
      buyerPhone: req.body.buyerPhone || req.user.phone,
      cardLast4: cardDigits.slice(-4) || null,
    }, { transaction });

    // Payment gateway is out of scope for the prototype: the test card is accepted.
    order.status = 'confirmed';
    order.confirmedAt = new Date();
    await order.save({ transaction });

    ticket.status = 'Sold';
    await ticket.save({ transaction });
    return order.id;
  });

  const created = await loadOrder({ id: orderId });
  const view = serializeOrder(created);
  queueEmail(req.user, 'orderConfirmed', {
    reference: view.orderReference, event: view.match, date: `${view.date} · ${view.kickoff}`,
    seat: view.seat, total: view.total, seller: created.ticket.seller.displayName,
  });
  queueEmail(created.ticket.seller.userId, 'ticketSold', {
    reference: view.orderReference, event: view.match, seat: view.seat, price: created.ticketPrice, fee: created.fee,
  });
  res.status(201).json({ order: view });
}));

// GET /api/orders/mine  ("My Tickets")
router.get('/mine', requireAuth, asyncHandler(async (req, res) => {
  const orders = await Order.findAll({ where: { buyerId: req.user.id }, include: orderInclude, order: [['createdAt', 'DESC']] });
  res.json({ orders: orders.map(serializeOrder) });
}));

router.get('/:reference', requireAuth, asyncHandler(async (req, res) => {
  const order = await loadOrder({ reference: req.params.reference });
  if (!order || (order.buyerId !== req.user.id && order.ticket.sellerProfileId !== req.sellerProfile.id)) throw new ApiError(404, 'Order not found.');
  res.json({ order: serializeOrder(order) });
}));

// PATCH /api/orders/:reference/status  { status: "delivered" | "cancelled" }
// Buyer or seller confirms the ticket was transferred ("delivered"),
// or the seller cancels. Both update the seller's delivery record and Trust Score.
router.patch('/:reference/status', requireAuth, asyncHandler(async (req, res) => {
  const nextStatus = req.body.status;
  if (!['delivered', 'cancelled'].includes(nextStatus)) throw new ApiError(400, 'Status must be "delivered" or "cancelled".');

  await sequelize.transaction(async (transaction) => {
    const order = await Order.findOne({ where: { reference: req.params.reference }, transaction, lock: transaction.LOCK.UPDATE });
    if (!order) throw new ApiError(404, 'Order not found.');
    const ticket = await Ticket.findByPk(order.ticketId, { transaction });
    const isBuyer = order.buyerId === req.user.id;
    const isSeller = ticket.sellerProfileId === req.sellerProfile.id;
    if (!isBuyer && !isSeller) throw new ApiError(404, 'Order not found.');
    if (order.status !== 'confirmed') throw new ApiError(400, `This order is already ${order.status}.`);
    if (nextStatus === 'cancelled' && !isSeller) throw new ApiError(403, 'Only the seller can cancel a confirmed order. Contact support for help.');

    const seller = await SellerProfile.findByPk(ticket.sellerProfileId, { transaction, lock: transaction.LOCK.UPDATE });
    order.status = nextStatus;
    if (nextStatus === 'delivered') {
      order.deliveredAt = new Date();
      seller.deliveredOrders += 1;
      seller.completedSales += 1;
    } else {
      ticket.status = 'Active';
      await ticket.save({ transaction });
    }
    seller.totalOrders += 1;
    await order.save({ transaction });
    await refreshTrustScore(seller, { transaction });
  });

  const updated = await loadOrder({ reference: req.params.reference });
  const view = serializeOrder(updated);
  if (nextStatus === 'delivered') {
    queueEmail(updated.buyerId, 'orderDelivered', { reference: view.orderReference, event: view.match });
    queueEmail(updated.ticket.seller.userId, 'saleDelivered', { reference: view.orderReference, event: view.match, trustScore: updated.ticket.seller.trustScore });
  } else {
    queueEmail(updated.buyerId, 'orderCancelled', { reference: view.orderReference, event: view.match });
  }
  res.json({ order: view });
}));

module.exports = router;
