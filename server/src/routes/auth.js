const express = require('express');
const bcrypt = require('bcryptjs');
const { sequelize, User, SellerProfile } = require('../models');
const { requireAuth, signToken } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { queueEmail } = require('../services/email');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function initialsFor(name) {
  return String(name).trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || 'TX';
}

function sessionPayload(user, profile) {
  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    phone: user.phone,
    sellerId: profile?.publicId,
    isLoggedIn: true,
  };
}

// FR1: one account for buying and selling.
router.post('/register', asyncHandler(async (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const phone = String(req.body.phone || '').trim();
  const password = String(req.body.password || '');

  if (!fullName) throw new ApiError(400, 'Enter your full name.');
  if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Enter a valid email address.');
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new ApiError(400, 'Password must have at least 8 characters, one letter and one number.');
  }
  if (await User.findOne({ where: { email } })) {
    throw new ApiError(409, 'An account using this email already exists. Try logging in instead.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const { user, profile } = await sequelize.transaction(async (transaction) => {
    const created = await User.create({ fullName, email, phone, passwordHash }, { transaction });
    const sellerProfile = await SellerProfile.create({
      userId: created.id,
      publicId: `seller-${created.id}`,
      displayName: fullName,
      initials: initialsFor(fullName),
      memberSince: String(new Date().getFullYear()),
    }, { transaction });
    return { user: created, profile: sellerProfile };
  });

  queueEmail(user, 'welcome');
  res.status(201).json({ token: signToken(user), user: sessionPayload(user, profile) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = await User.scope('withPassword').findOne({ where: { email }, include: [{ model: SellerProfile, as: 'sellerProfile' }] });
  if (!user || user.deletedAt || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, "We couldn't log you in with those details. Check your email and password and try again.");
  }
  res.json({ token: signToken(user), user: sessionPayload(user, user.sellerProfile) });
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  res.json({ user: sessionPayload(req.user, req.sellerProfile) });
}));

module.exports = router;
