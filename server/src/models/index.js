const { Sequelize } = require('sequelize');
const env = process.env.NODE_ENV || 'development';
const config = require('../config/database')[env];

if (!config.url) {
  throw new Error('DATABASE_URL is missing. Copy server/.env.example to server/.env and fill it in.');
}

const sequelize = new Sequelize(config.url, config);

const User = require('./User')(sequelize);
const SellerProfile = require('./SellerProfile')(sequelize);
const Event = require('./Event')(sequelize);
const Ticket = require('./Ticket')(sequelize);
const Order = require('./Order')(sequelize);
const Review = require('./Review')(sequelize);
const EmailMessage = require('./EmailMessage')(sequelize);
const Feedback = require('./Feedback')(sequelize);

// One account can buy and sell: every User has one SellerProfile.
User.hasOne(SellerProfile, { foreignKey: 'userId', as: 'sellerProfile' });
SellerProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// An Event has many Tickets (listings); each Ticket is listed by one SellerProfile.
Event.hasMany(Ticket, { foreignKey: 'eventId', as: 'tickets' });
Ticket.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });
SellerProfile.hasMany(Ticket, { foreignKey: 'sellerProfileId', as: 'tickets' });
Ticket.belongsTo(SellerProfile, { foreignKey: 'sellerProfileId', as: 'seller' });

// A buyer (User) places Orders; each Order is for one Ticket.
User.hasMany(Order, { foreignKey: 'buyerId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });
Ticket.hasMany(Order, { foreignKey: 'ticketId', as: 'orders' });
Order.belongsTo(Ticket, { foreignKey: 'ticketId', as: 'ticket' });

// A delivered Order can receive exactly one Review about the seller.
Order.hasOne(Review, { foreignKey: 'orderId', as: 'review' });
Review.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
SellerProfile.hasMany(Review, { foreignKey: 'sellerProfileId', as: 'reviews' });
Review.belongsTo(SellerProfile, { foreignKey: 'sellerProfileId', as: 'seller' });
User.hasMany(Review, { foreignKey: 'buyerId', as: 'reviewsWritten' });
Review.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });

// Emails sent to a user (TixHub inbox).
User.hasMany(EmailMessage, { foreignKey: 'userId', as: 'emails' });
EmailMessage.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { sequelize, Sequelize, User, SellerProfile, Event, Ticket, Order, Review, EmailMessage, Feedback };
