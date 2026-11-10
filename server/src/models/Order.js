const { DataTypes } = require('sequelize');

// Order life cycle (report section 3.6.3): pending -> confirmed -> delivered.
module.exports = (sequelize) => sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  reference: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  buyerId: { type: DataTypes.INTEGER, allowNull: false },
  ticketId: { type: DataTypes.STRING(60), allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  ticketPrice: { type: DataTypes.INTEGER, allowNull: false },
  fee: { type: DataTypes.INTEGER, allowNull: false },
  total: { type: DataTypes.INTEGER, allowNull: false },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'delivered', 'cancelled'),
    defaultValue: 'pending',
  },
  buyerName: { type: DataTypes.STRING(120) },
  buyerEmail: { type: DataTypes.STRING(160) },
  buyerPhone: { type: DataTypes.STRING(40) },
  cardLast4: { type: DataTypes.STRING(4) },
  confirmedAt: { type: DataTypes.DATE },
  deliveredAt: { type: DataTypes.DATE },
}, { tableName: 'Orders' });
