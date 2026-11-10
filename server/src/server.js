require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const app = require('./app');
const { sequelize } = require('./models');

const PORT = Number(process.env.PORT) || 5000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL.');
  } catch (error) {
    console.error('Could not connect to PostgreSQL. Check DATABASE_URL in server/.env.');
    console.error(error.message);
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`TixHub API running on http://localhost:${PORT}/api`));
})();
