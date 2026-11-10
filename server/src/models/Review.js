const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Review', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  orderId: { type: DataTypes.INTEGER, allowNull: true, unique: true },
  sellerProfileId: { type: DataTypes.INTEGER, allowNull: false },
  buyerId: { type: DataTypes.INTEGER, allowNull: true },
  rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
  tags: { type: DataTypes.JSONB, defaultValue: [] },
  comment: { type: DataTypes.TEXT },
}, { tableName: 'Reviews' });
