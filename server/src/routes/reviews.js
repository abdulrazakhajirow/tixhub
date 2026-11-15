const express = require('express');
const { sequelize, Order, Ticket, SellerProfile, Review } = require('../models');
const { requireAuth } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { refreshTrustScore, trustBreakdown } = require('../services/trustScore');
const { queueEmail } = require('../services/email');

const router = express.Router();

// FR8: POST /api/reviews  { orderReference, rating (1-5), tags[], comment }
// Only the buyer of a "delivered" order can review, and only once.
router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ApiError(400, 'Rating must be a whole number from 1 to 5.');
  const tags = Array.isArray(req.body.tags) ? req.body.tags.map(String).slice(0, 6) : [];
  const comment = String(req.body.comment || '').trim().slice(0, 1000);

  const result = await sequelize.transaction(async (transaction) => {
    const order = await Order.findOne({
      where: { reference: req.body.orderReference },
      include: [{ model: Ticket, as: 'ticket' }, { model: Review, as: 'review' }],
      transaction,
    });
    if (!order || order.buyerId !== req.user.id) throw new ApiError(404, 'Order not found.');
    if (order.status !== 'delivered') throw new ApiError(400, 'You can rate the seller after you confirm the ticket was received.');
    if (order.review) throw new ApiError(409, 'You have already reviewed this order.');

    const seller = await SellerProfile.findByPk(order.ticket.sellerProfileId, { transaction, lock: transaction.LOCK.UPDATE });
    const review = await Review.create({
      orderId: order.id, sellerProfileId: seller.id, buyerId: req.user.id, rating, tags, comment,
    }, { transaction });
    seller.ratingSum += rating;
    seller.reviewCount += 1;
    await refreshTrustScore(seller, { transaction });
    return { review, seller };
  });

  queueEmail(result.seller.userId, 'newReview', { rating, comment, trustScore: result.seller.trustScore });
  res.status(201).json({
    review: { id: result.review.id, rating, tags, comment },
    seller: { id: result.seller.publicId, trustScore: result.seller.trustScore, breakdown: trustBreakdown(result.seller) },
  });
}));

module.exports = router;
