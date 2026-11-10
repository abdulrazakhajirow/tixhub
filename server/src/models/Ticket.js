const { DataTypes } = require('sequelize');

// A Ticket row is one resale listing (one or more seats) created by a seller.
module.exports = (sequelize) => sequelize.define('Ticket', {
  id: { type: DataTypes.STRING(60), primaryKey: true },
  eventId: { type: DataTypes.STRING(40), allowNull: false },
  sellerProfileId: { type: DataTypes.INTEGER, allowNull: false },
  stand: { type: DataTypes.STRING(60) },
  section: { type: DataTypes.STRING(60) },
  row: { type: DataTypes.STRING(20) },
  seats: { type: DataTypes.STRING(40) },
  quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 8 } },
  view: { type: DataTypes.STRING(80) },
  viewScore: { type: DataTypes.INTEGER, defaultValue: 75 },
  transferType: { type: DataTypes.STRING(60), defaultValue: 'Mobile transfer' },
  faceValue: { type: DataTypes.INTEGER },
  price: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
  fee: { type: DataTypes.INTEGER, allowNull: false },
  status: {
    type: DataTypes.ENUM('Submitted for review', 'Active', 'Sold', 'Withdrawn', 'Rejected'),
    defaultValue: 'Active',
  },
  label: { type: DataTypes.STRING(30), defaultValue: '' },
  ticketFile: { type: DataTypes.STRING },
  location: { type: DataTypes.JSONB, defaultValue: {} },
}, { tableName: 'Tickets' });
