const jwt = require('jsonwebtoken');
const { User, SellerProfile } = require('../models');

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Requires "Authorization: Bearer <token>". Adds req.user and req.sellerProfile.
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.sub, { include: [{ model: SellerProfile, as: 'sellerProfile' }] });
    if (!user || user.deletedAt) return res.status(401).json({ message: 'Account not found. Please log in again.', code: 'SESSION_EXPIRED' });
    req.user = user;
    req.sellerProfile = user.sellerProfile;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.', code: 'SESSION_EXPIRED' });
  }
}

module.exports = { requireAuth, signToken };
