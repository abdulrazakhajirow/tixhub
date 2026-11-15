const { DataTypes } = require('sequelize');

// Every email TixHub creates is stored here and shown in the user's inbox (Settings page).
module.exports = (sequelize) => sequelize.define('EmailMessage', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: true },
  toEmail: { type: DataTypes.STRING(160), allowNull: false },
  kind: { type: DataTypes.STRING(40), allowNull: false },
  subject: { type: DataTypes.STRING(200), allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'saved' },
  error: { type: DataTypes.STRING(300) },
}, { tableName: 'EmailMessages' });
