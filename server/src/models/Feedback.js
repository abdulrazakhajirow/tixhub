const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Feedback', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: true },
  name: { type: DataTypes.STRING(80) },
  role: { type: DataTypes.STRING(40) },
  device: { type: DataTypes.STRING(20) },
  tasksTried: { type: DataTypes.JSONB, defaultValue: [] },
  ratings: { type: DataTypes.JSONB, allowNull: false },
  overall: { type: DataTypes.INTEGER, allowNull: false },
  likedMost: { type: DataTypes.TEXT },
  improve: { type: DataTypes.TEXT },
  problems: { type: DataTypes.TEXT },
}, { tableName: 'Feedback', freezeTableName: true });
