// Loads the prototype events, sellers and listings into PostgreSQL.
// Run with:  npm run db:seed   (after npm run db:migrate)
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const { sequelize, User, SellerProfile, Event, Ticket, Order, Review, EmailMessage } = require('../models');
const { templates } = require('../services/email');
const { calculateTrustScore } = require('../services/trustScore');
const { marketFee } = require('../services/marketStats');
const data = require('./data');

const DEMO_PASSWORD = 'Password123';
const DAY = 24 * 60 * 60 * 1000;
// Days from today for each seeded event, so the catalogue is always upcoming.
const EVENT_OFFSETS = [6, 10, 14, 20, 25, 31, 37];
// How many tickets were sold in the past week per event; this is what drives
// the demand indicator (sold / active listings).
const RECENT_SALES = { High: 9, Limited: 8, Rising: 4, Medium: 3 };

function isoDay(offsetDays) {
  return new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);
}

function rangeOf(marketRange) {
  const [min, max] = marketRange.replace('SAR ', '').split('-').map(Number);
  return { min, max };
}

function emailFor(seller) {
  if (seller.id === 'seller-current') return 'demo@tixhub.test';
  return `${seller.displayName.toLowerCase().replace(/[^a-z]+/g, '.')}@tixhub.test`;
}

async function main() {
  await sequelize.authenticate();
  await sequelize.query('TRUNCATE "EmailMessages", "Reviews", "Orders", "Tickets", "Events", "SellerProfiles", "Users" RESTART IDENTITY CASCADE;');
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Users + SellerProfiles
  const sellerByPublicId = {};
  for (const seller of data.sellers) {
    const user = await User.create({ fullName: seller.displayName, email: emailFor(seller), phone: '+966 50 000 0000', passwordHash });
    const rating = seller.rating || 0;
    const cancelled = seller.completedSales ? Math.max(1, Math.round(seller.completedSales * 0.01)) + (rating && rating < 4.5 ? 2 : 0) : 0;
    const profile = SellerProfile.build({
      userId: user.id,
      publicId: seller.id,
      displayName: seller.displayName,
      initials: seller.initials,
      identityStatus: seller.identityStatus,
      identityVerified: seller.identityStatus === 'Identity checked',
      responseLabel: seller.responseLabel,
      memberSince: seller.memberSince,
      ratingSum: rating * seller.reviewCount,
      reviewCount: seller.reviewCount,
      completedSales: seller.completedSales,
      deliveredOrders: seller.completedSales,
      totalOrders: seller.completedSales + cancelled,
    });
    profile.trustScore = calculateTrustScore(profile);
    await profile.save();
    sellerByPublicId[seller.id] = profile;
  }

  const buyer = await User.create({ fullName: 'Sara Alqahtani', email: 'buyer@tixhub.test', phone: '+966 55 123 4567', passwordHash });
  await SellerProfile.create({ userId: buyer.id, publicId: `seller-${buyer.id}`, displayName: buyer.fullName, initials: 'SA', memberSince: '2026' });
  const history = await User.create({ fullName: 'Marketplace history', email: 'history@tixhub.test', passwordHash });
  await SellerProfile.create({ userId: history.id, publicId: `seller-${history.id}`, displayName: 'History', initials: 'MH', memberSince: '2025' });

  // Seed review texts (these are part of each seller's reviewCount above).
  let reviewAge = 2;
  for (const seller of data.sellers) {
    for (const review of seller.reviews) {
      const created = await Review.create({ sellerProfileId: sellerByPublicId[seller.id].id, buyerId: history.id, rating: review.rating, comment: review.text, tags: [] });
      await sequelize.query('UPDATE "Reviews" SET "createdAt" = NOW() - (:days || \' days\')::interval WHERE id = :id', { replacements: { id: created.id, days: String(reviewAge) } });
      reviewAge += 5;
    }
  }

  // 2. Events + active listings
  const sellerIds = data.sellers.filter((s) => s.completedSales > 0).map((s) => s.id);
  const historyOrders = [];
  let ticketCounter = 0;

  for (const [index, source] of data.events.entries()) {
    const range = rangeOf(source.marketRange);
    const event = await Event.create({
      id: source.id,
      aliases: source.aliases,
      title: source.title,
      category: source.category,
      type: source.type,
      competition: source.competition,
      eventDate: isoDay(EVENT_OFFSETS[index] ?? 7 + index * 5),
      kickoff: source.kickoff,
      venueName: source.venueName,
      city: source.city,
      country: source.country,
      area: source.area,
      faceValue: Math.ceil(source.resaleCap / 1.3),
      meta: { palette: source.palette, symbol: source.symbol },
    });

    // Copy the 7 prototype listings to every event, scaling prices into its range.
    for (const listing of data.listings) {
      const position = (listing.price - 505) / (580 - 505);
      const price = Math.round(range.min + position * (range.max - range.min));
      await Ticket.create({
        ...listing,
        id: index === 0 ? listing.id : `${event.id}-${listing.id}`,
        eventId: event.id,
        sellerProfileId: sellerByPublicId[listing.sellerId].id,
        faceValue: event.faceValue,
        price,
        fee: marketFee(price),
        status: 'Active',
        location: {},
      });
    }

    // The demo seller account (demo@tixhub.test) gets one live listing on every other event.
    if (index % 2 === 1) {
      const price = Math.round((range.min + range.max) / 2);
      await Ticket.create({
        id: `DEMO-${event.id}`, eventId: event.id, sellerProfileId: sellerByPublicId['seller-current'].id,
        stand: 'South', section: 'S1', row: 'D', seats: '07-08', quantity: 2, view: 'End view', viewScore: 80,
        transferType: 'Mobile transfer', faceValue: event.faceValue, price, fee: marketFee(price), status: 'Active',
      });
    }

    // Recent sales history for the demand indicator and price suggestion.
    const sales = RECENT_SALES[source.originalDemand] ?? 3;
    for (let i = 0; i < sales; i += 1) {
      ticketCounter += 1;
      const price = Math.round(range.min + ((i * 37) % 100) / 100 * (range.max - range.min));
      const sellerId = sellerIds[(i + index) % sellerIds.length];
      const sold = await Ticket.create({
        id: `HIST-${String(ticketCounter).padStart(4, '0')}`,
        eventId: event.id,
        sellerProfileId: sellerByPublicId[sellerId].id,
        stand: 'North', section: 'N3', row: String.fromCharCode(65 + (i % 10)), seats: `${10 + i}-${11 + i}`,
        quantity: 2, view: 'Sold listing', transferType: 'Mobile transfer',
        faceValue: event.faceValue, price, fee: marketFee(price), status: 'Sold',
      });
      const order = await Order.create({
        reference: `TXH-HIST-${String(ticketCounter).padStart(4, '0')}`,
        buyerId: history.id, ticketId: sold.id, quantity: 2,
        ticketPrice: price, fee: sold.fee, total: price + sold.fee,
        status: 'delivered', confirmedAt: new Date(), deliveredAt: new Date(),
      });
      historyOrders.push({ id: order.id, daysAgo: 1 + (i % 6) });
    }
  }

  for (const { id, daysAgo } of historyOrders) {
    await sequelize.query('UPDATE "Orders" SET "createdAt" = NOW() - (:days || \' days\')::interval WHERE id = :id', { replacements: { id, days: String(daysAgo) } });
  }

  // 3. Demo orders for the buyer account: one awaiting delivery, one delivered and ready to review.
  const demoTickets = [
    { id: 'DEMO-LIST-0001', eventId: 'NSL-1101', seller: 'seller-ks', price: 420, status: 'confirmed' },
    { id: 'DEMO-LIST-0002', eventId: 'TLC-1120', seller: 'seller-nm', price: 310, status: 'delivered' },
  ];
  for (const [i, demo] of demoTickets.entries()) {
    const ticket = await Ticket.create({
      id: demo.id, eventId: demo.eventId, sellerProfileId: sellerByPublicId[demo.seller].id,
      stand: 'East', section: 'E1', row: 'F', seats: '04-05', quantity: 2, view: 'Side view',
      transferType: 'Mobile transfer', price: demo.price, fee: marketFee(demo.price), status: 'Sold',
    });
    await Order.create({
      reference: `TXH-CONF-DEMO${i + 1}`, buyerId: buyer.id, ticketId: ticket.id, quantity: 2,
      ticketPrice: demo.price, fee: ticket.fee, total: demo.price + ticket.fee, status: demo.status,
      buyerName: buyer.fullName, buyerEmail: buyer.email, buyerPhone: buyer.phone, cardLast4: '4242',
      confirmedAt: new Date(), deliveredAt: demo.status === 'delivered' ? new Date() : null,
    });
  }

  // A few example emails so the demo buyer's inbox (Settings page) is not empty.
  // Created directly (not sent through SMTP) because the demo addresses are not real.
  const inbox = [
    ['welcome', {}],
    ['orderConfirmed', { reference: 'TXH-CONF-DEMO1', event: 'Neon Skyline Live', date: 'see My Tickets', seat: 'East Stand E1 · Row F · Seats 04-05', total: 445, seller: 'Khalid Saleh' }],
    ['orderDelivered', { reference: 'TXH-CONF-DEMO2', event: 'The Last Curtain' }],
  ];
  for (const [kind, values] of inbox) {
    const { subject, body } = templates[kind]({ name: buyer.fullName, ...values });
    await EmailMessage.create({ userId: buyer.id, toEmail: buyer.email, kind, subject, body: `${body}\n\n— TixHub, the trusted ticket resale marketplace`, status: 'saved' });
  }

  const counts = await Promise.all([User.count(), SellerProfile.count(), Event.count(), Ticket.count(), Order.count(), Review.count(), EmailMessage.count()]);
  console.log(`Seeded Users=${counts[0]} SellerProfiles=${counts[1]} Events=${counts[2]} Tickets=${counts[3]} Orders=${counts[4]} Reviews=${counts[5]} EmailMessages=${counts[6]}`);
  console.log(`Demo logins (password ${DEMO_PASSWORD}): buyer@tixhub.test (buyer), demo@tixhub.test (seller), alya.rahman@tixhub.test (seller)`);
  await sequelize.close();
}

main().catch(async (error) => {
  console.error(error);
  await sequelize.close();
  process.exit(1);
});
