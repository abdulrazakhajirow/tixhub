// Connection test: npm run db:check
// Shows that the backend can reach PostgreSQL and lists the rows in each table.
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { sequelize, User, SellerProfile, Event, Ticket, Order, Review } = require('../models');

(async () => {
  try {
    await sequelize.authenticate();
    const [[info]] = await sequelize.query('SELECT version() AS version, current_database() AS database, current_user AS "user"');
    console.log('✔ Connected to PostgreSQL');
    console.log(`  Database : ${info.database}`);
    console.log(`  User     : ${info.user}`);
    console.log(`  Server   : ${info.version.split(',')[0]}`);
    console.log('\n  Table            Rows');
    const tables = { Users: User, SellerProfiles: SellerProfile, Events: Event, Tickets: Ticket, Orders: Order, Reviews: Review };
    for (const [name, model] of Object.entries(tables)) {
      console.log(`  ${name.padEnd(16)} ${await model.count()}`);
    }
    await sequelize.close();
  } catch (error) {
    console.error('✘ Could not connect to PostgreSQL');
    console.error(`  ${error.message}`);
    console.error('  Check DATABASE_URL in server/.env and that PostgreSQL is running.');
    process.exit(1);
  }
})();
