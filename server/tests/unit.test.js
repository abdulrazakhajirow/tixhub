// Unit tests: individual functions tested on their own, without the API or database.
// Report section 5.4.1. Run: npm run test:unit
const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const { calculateTrustScore, trustBreakdown } = require('../src/services/trustScore');
const { demandLevel, median, resaleCap, marketFee } = require('../src/services/marketStats');
const { templates } = require('../src/services/email');
const { QUESTIONS } = require('../src/services/feedbackQuestions');

test('UT-01 Trust Score of an experienced, well-rated seller', () => {
  // rating 4.9 from 42 reviews, 184 of 186 closed orders delivered, 184 sales
  const score = calculateTrustScore({ ratingSum: 4.9 * 42, reviewCount: 42, completedSales: 184, deliveredOrders: 184, totalOrders: 186 });
  assert.equal(score, 99); // 0.5*98 + 0.3*98.9 + 0.2*100
});

test('UT-02 Trust Score is empty for a brand-new seller', () => {
  const result = trustBreakdown({ ratingSum: 0, reviewCount: 0, completedSales: 0, deliveredOrders: 0, totalOrders: 0 });
  assert.equal(result.score, null);
  assert.equal(result.isNewSeller, true);
});

test('UT-03 Low ratings and cancellations lower the Trust Score', () => {
  const good = calculateTrustScore({ ratingSum: 5 * 10, reviewCount: 10, completedSales: 10, deliveredOrders: 10, totalOrders: 10 });
  const poor = calculateTrustScore({ ratingSum: 2 * 10, reviewCount: 10, completedSales: 10, deliveredOrders: 6, totalOrders: 10 });
  assert.ok(poor < good, `${poor} should be lower than ${good}`);
  assert.ok(good >= 0 && good <= 100 && poor >= 0 && poor <= 100);
});

test('UT-04 Demand level thresholds (Low / Medium / High)', () => {
  assert.equal(demandLevel(9, 7).level, 'High');   // ratio 1.29
  assert.equal(demandLevel(7, 7).level, 'High');   // ratio 1.00
  assert.equal(demandLevel(3, 7).level, 'Medium'); // ratio 0.43
  assert.equal(demandLevel(1, 7).level, 'Low');    // ratio 0.14
  assert.equal(demandLevel(0, 0).level, 'Low');    // no listings: no division by zero
});

test('UT-05 Resale price cap is face value + 30%', () => {
  assert.equal(resaleCap(400), 520);
  assert.equal(resaleCap(447), 581);
});

test('UT-06 Marketplace fee is 6% of the price, rounded', () => {
  assert.equal(marketFee(540), 32);
  assert.equal(marketFee(100), 6);
});

test('UT-07 Median used by the price suggestion', () => {
  assert.equal(median([505, 540, 580]), 540);
  assert.equal(median([500, 520, 540, 560]), 530);
  assert.equal(median([]), null);
});

test('UT-08 Passwords are hashed and can be verified', async () => {
  const hash = await bcrypt.hash('Secret123', 10);
  assert.notEqual(hash, 'Secret123');
  assert.match(hash, /^\$2[aby]\$10\$/);
  assert.equal(await bcrypt.compare('Secret123', hash), true);
  assert.equal(await bcrypt.compare('wrong-pass1', hash), false);
});

test('UT-09 Order confirmation email contains the order details', () => {
  const email = templates.orderConfirmed({ name: 'Sara', reference: 'TXH-CONF-1234', event: 'Neon Skyline Live', date: 'Sat', seat: 'E1 Row F', total: 445, seller: 'Khalid' });
  assert.match(email.subject, /TXH-CONF-1234/);
  assert.match(email.body, /SAR 445/);
  assert.match(email.body, /Confirm received/);
});

test('UT-10 Ticket-sold email shows the seller payout (price minus fee)', () => {
  const email = templates.ticketSold({ name: 'Alya', reference: 'TXH-CONF-1', event: 'X', seat: 'A1', price: 540, fee: 32 });
  assert.match(email.body, /You receive: SAR 508/);
});

test('UT-11 Feedback form has 10 questions with unique IDs', () => {
  assert.equal(QUESTIONS.length, 10);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 10);
});
