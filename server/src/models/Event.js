const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Event', {
  id: { type: DataTypes.STRING(40), primaryKey: true },
  aliases: { type: DataTypes.JSONB, defaultValue: [] },
  title: { type: DataTypes.STRING(160), allowNull: false },
  category: { type: DataTypes.STRING(40), allowNull: false },
  type: { type: DataTypes.STRING(60) },
  competition: { type: DataTypes.STRING(120) },
  eventDate: { type: DataTypes.DATEONLY, allowNull: false },
  kickoff: { type: DataTypes.STRING(5) },
  venueName: { type: DataTypes.STRING(120), allowNull: false },
  city: { type: DataTypes.STRING(60), allowNull: false },
  country: { type: DataTypes.STRING(60), defaultValue: 'Saudi Arabia' },
  area: { type: DataTypes.STRING(60) },
  faceValue: { type: DataTypes.INTEGER, allowNull: false },
  // Display-only fields used by the existing frontend design.
  meta: { type: DataTypes.JSONB, defaultValue: {} },
}, { tableName: 'Events' });
