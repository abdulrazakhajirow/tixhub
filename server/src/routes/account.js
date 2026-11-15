// Account: profile, photo, password, notification settings, email inbox, delete account.
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { Op } = require('sequelize');
const { sequelize, User, SellerProfile, Order, Ticket, Event, Review, EmailMessage } = require('../models');
const { requireAuth } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { trustBreakdown } = require('../services/trustScore');
const { queueEmail, smtpConfigured } = require('../services/email');
const { serializeOrder, serializeMyListing } = require('../services/serializers');

const router = express.Router();
router.use(requireAuth);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RULE = (value) => value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);

const avatarUpload = multer({
  storage: multer.diskStorage({
    destination: path.resolve(__dirname, '../../uploads/avatars'),
    filename: (req, file, cb) => cb(null, `user-${req.user.id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new ApiError(400, 'Photo must be a JPG, PNG or WebP image.'), ok);
  },
});

function initialsFor(name) {
  return String(name).trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || 'TX';
}

function accountPayload(user, profile) {
  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarFile ? `/api/uploads/avatars/${user.avatarFile}` : null,
    notifyEmail: user.notifyEmail,
    passwordChangedAt: user.passwordChangedAt,
    memberSince: user.createdAt,
    sellerId: profile?.publicId,
    emailDelivery: smtpConfigured() ? 'gmail' : 'inbox-only',
  };
}

// GET /api/account  → profile + seller stats + recent activity (Profile page)
router.get('/', asyncHandler(async (req, res) => {
  const profile = req.sellerProfile;
  const [reviews, orders, listings] = await Promise.all([
    Review.findAll({ where: { sellerProfileId: profile.id }, order: [['createdAt', 'DESC']], limit: 5 }),
    Order.findAll({
      where: { buyerId: req.user.id },
      include: [
        { model: Ticket, as: 'ticket', include: [{ model: Event, as: 'event' }, { model: SellerProfile, as: 'seller' }] },
        { model: Review, as: 'review', attributes: ['id'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 5,
    }),
    Ticket.findAll({ where: { sellerProfileId: profile.id }, include: [{ model: Event, as: 'event' }], order: [['createdAt', 'DESC']], limit: 5 }),
  ]);
  const breakdown = trustBreakdown(profile);
  res.json({
    account: accountPayload(req.user, profile),
    seller: {
      id: profile.publicId,
      trustScore: profile.trustScore,
      averageRating: breakdown.averageRating,
      reviewCount: profile.reviewCount,
      completedSales: profile.completedSales,
      identityStatus: profile.identityStatus,
      breakdown,
    },
    reviews: reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment || (review.tags || []).join(' · ') || 'Rated this seller.',
      createdAt: review.createdAt,
    })),
    recentOrders: orders.map(serializeOrder),
    recentListings: listings.map(serializeMyListing),
  });
}));

// PATCH /api/account  { fullName, email, phone }
router.patch('/', asyncHandler(async (req, res) => {
  const fullName = String(req.body.fullName ?? req.user.fullName).trim();
  const email = String(req.body.email ?? req.user.email).trim().toLowerCase();
  const phone = String(req.body.phone ?? req.user.phone ?? '').trim();
  if (!fullName) throw new ApiError(400, 'Enter your full name.');
  if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Enter a valid email address.');
  if (email !== req.user.email && await User.findOne({ where: { email } })) {
    throw new ApiError(409, 'Another account already uses this email.');
  }

  await sequelize.transaction(async (transaction) => {
    await req.user.update({ fullName, email, phone }, { transaction });
    await req.sellerProfile.update({ displayName: fullName, initials: initialsFor(fullName) }, { transaction });
  });
  queueEmail(req.user, 'profileUpdated');
  res.json({ account: accountPayload(req.user, req.sellerProfile) });
}));

// POST /api/account/avatar  (multipart, field "photo")
router.post('/avatar', avatarUpload.single('photo'), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose a photo to upload.');
  await req.user.update({ avatarFile: req.file.filename });
  res.json({ account: accountPayload(req.user, req.sellerProfile) });
}));

// PATCH /api/account/password  { currentPassword, newPassword }
router.patch('/password', asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  const user = await User.scope('withPassword').findByPk(req.user.id);
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new ApiError(400, 'Your current password is not correct.');
  if (!PASSWORD_RULE(newPassword)) throw new ApiError(400, 'New password must have at least 8 characters, one letter and one number.');
  if (currentPassword === newPassword) throw new ApiError(400, 'Choose a password that is different from your current one.');
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.passwordChangedAt = new Date();
  await user.save();
  queueEmail(req.user, 'passwordChanged');
  res.json({ message: 'Password changed.', passwordChangedAt: user.passwordChangedAt });
}));

// PATCH /api/account/settings  { notifyEmail }
router.patch('/settings', asyncHandler(async (req, res) => {
  if (typeof req.body.notifyEmail !== 'boolean') throw new ApiError(400, 'notifyEmail must be true or false.');
  await req.user.update({ notifyEmail: req.body.notifyEmail });
  res.json({ account: accountPayload(req.user, req.sellerProfile) });
}));

// GET /api/account/payment-cards  → cards used in past orders (only the last 4 digits are stored)
router.get('/payment-cards', asyncHandler(async (req, res) => {
  const orders = await Order.findAll({
    where: { buyerId: req.user.id, cardLast4: { [Op.ne]: null } },
    attributes: ['cardLast4', 'createdAt'],
    order: [['createdAt', 'DESC']],
  });
  const seen = new Map();
  for (const order of orders) {
    if (!seen.has(order.cardLast4)) seen.set(order.cardLast4, { last4: order.cardLast4, lastUsed: order.createdAt, uses: 0 });
    seen.get(order.cardLast4).uses += 1;
  }
  res.json({ cards: [...seen.values()] });
}));

// GET /api/account/emails  → the user's email inbox
router.get('/emails', asyncHandler(async (req, res) => {
  const emails = await EmailMessage.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: 50 });
  res.json({
    delivery: smtpConfigured() ? 'gmail' : 'inbox-only',
    emails: emails.map((email) => ({
      id: email.id, kind: email.kind, subject: email.subject, body: email.body,
      status: email.status, error: email.error, toEmail: email.toEmail, createdAt: email.createdAt,
    })),
  });
}));

// DELETE /api/account  { password }
// The account is anonymised instead of hard-deleted so past orders and
// reviews (which other users and Trust Scores depend on) stay consistent.
router.delete('/', asyncHandler(async (req, res) => {
  const user = await User.scope('withPassword').findByPk(req.user.id);
  if (!(await bcrypt.compare(String(req.body.password || ''), user.passwordHash))) {
    throw new ApiError(400, 'Enter your current password to delete your account.');
  }
  const pending = await Order.count({ where: { buyerId: user.id, status: 'confirmed' } });
  const pendingSales = await Order.count({
    where: { status: 'confirmed' },
    include: [{ model: Ticket, as: 'ticket', where: { sellerProfileId: req.sellerProfile.id }, attributes: [] }],
  });
  if (pending || pendingSales) {
    throw new ApiError(409, 'You have orders waiting for ticket delivery. Finish or cancel them before deleting your account.');
  }

  await sequelize.transaction(async (transaction) => {
    await Ticket.update({ status: 'Withdrawn' }, { where: { sellerProfileId: req.sellerProfile.id, status: 'Active' }, transaction });
    await user.update({
      fullName: 'Deleted user',
      email: `deleted-${user.id}-${crypto.randomBytes(3).toString('hex')}@tixhub.invalid`,
      phone: null,
      avatarFile: null,
      passwordHash: await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10),
      deletedAt: new Date(),
    }, { transaction });
    await req.sellerProfile.update({ displayName: 'Deleted user', initials: 'DU' }, { transaction });
  });
  res.json({ message: 'Your account was deleted.' });
}));

module.exports = router;
