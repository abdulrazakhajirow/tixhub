const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fullName: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(160), allowNull: false, unique: true, validate: { isEmail: true } },
  phone: { type: DataTypes.STRING(40) },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  notifyEmail: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  avatarFile: { type: DataTypes.STRING },
  passwordChangedAt: { type: DataTypes.DATE },
  deletedAt: { type: DataTypes.DATE },
}, {
  tableName: 'Users',
  defaultScope: { attributes: { exclude: ['passwordHash'] } },
  scopes: { withPassword: { attributes: { include: ['passwordHash'] } } },
});
