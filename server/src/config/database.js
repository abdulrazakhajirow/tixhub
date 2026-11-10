// Database settings shared by the running API and by sequelize-cli (migrations).
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const useSsl = String(process.env.DATABASE_SSL).toLowerCase() === 'true';

const base = {
  url: process.env.DATABASE_URL,
  dialect: 'postgres',
  logging: false,
  dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
};

module.exports = {
  development: base,
  test: base,
  production: base,
};
