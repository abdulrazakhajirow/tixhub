const { DataTypes } = require('sequelize');

// Seller reputation data. The aggregate columns (ratingSum, reviewCount,
// completedSales, deliveredOrders, totalOrders) are updated every time an
// order or review changes, and trustScore is recalculated from them.
module.exports = (sequelize) => sequelize.define('SellerProfile', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  publicId: { type: DataTypes.STRING(60), allowNull: false, unique: true },
  displayName: { type: DataTypes.STRING(120), allowNull: false },
  initials: { type: DataTypes.STRING(4), allowNull: false },
  identityStatus: { type: DataTypes.STRING(60), defaultValue: 'New seller' },
  identityVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  responseLabel: { type: DataTypes.STRING(80), defaultValue: 'New marketplace seller' },
  memberSince: { type: DataTypes.STRING(4) },
  ratingSum: { type: DataTypes.FLOAT, defaultValue: 0 },
  reviewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  completedSales: { type: DataTypes.INTEGER, defaultValue: 0 },
  deliveredOrders: { type: DataTypes.INTEGER, defaultValue: 0 },
  totalOrders: { type: DataTypes.INTEGER, defaultValue: 0 },
  trustScore: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'SellerProfiles' });
