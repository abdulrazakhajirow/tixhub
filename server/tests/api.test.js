// API functional tests (one test per functional requirement, report section 3.5.1).
// Run against a freshly seeded database:   npm run db:reset && npm test
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { sequelize } = require('../src/models');

let server;
let base;

async function call(path, { method = 'GET', body, token, formData } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${base}${path}`, { method, headers, body: formData || (body ? JSON.stringify(body) : undefined) });
  return { status: res.status, data: await res.json() };
}

async function login(email, password = 'Password123') {
  const { data } = await call('/auth/login', { method: 'POST', body: { email, password } });
  return data.token;
}

test.before(async () => {
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(async () => {
  server.close();
  await sequelize.close();
});

const unique = Date.now();
let buyerToken;
let sellerToken;
let newListingId;

test('FR1 register a new account, then log in with it', async () => {
  const email = `tester${unique}@example.com`;
  const reg = await call('/auth/register', { method: 'POST', body: { fullName: 'Test Buyer', email, phone: '+966 500000000', password: 'Secret123' } });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);
  assert.ok(reg.data.user.sellerId, 'every account also gets a seller profile');

  const dup = await call('/auth/register', { method: 'POST', body: { fullName: 'Again', email, password: 'Secret123' } });
  assert.equal(dup.status, 409, 'duplicate email is rejected');

  const ok = await call('/auth/login', { method: 'POST', body: { email, password: 'Secret123' } });
  assert.equal(ok.status, 200);
  buyerToken = ok.data.token;

  const bad = await call('/auth/login', { method: 'POST', body: { email, password: 'wrong-password1' } });
  assert.equal(bad.status, 401, 'wrong password is rejected');
});

test('NFR security: passwords are stored hashed, protected routes need a token', async () => {
  const [rows] = await sequelize.query('SELECT "passwordHash" FROM "Users" LIMIT 1');
  assert.match(rows[0].passwordHash, /^\$2[aby]\$/, 'bcrypt hash');
  const noToken = await call('/orders/mine');
  assert.equal(noToken.status, 401);
});

test('FR2 search and filter listings by event, city and price', async () => {
  const all = await call('/events');
  assert.equal(all.status, 200);
  assert.ok(all.data.events.length >= 7);

  const jeddah = await call('/tickets?city=Jeddah');
  assert.ok(jeddah.data.listings.length > 0);
  assert.ok(jeddah.data.listings.every((l) => l.city === 'Jeddah'));

  const cheap = await call('/tickets?maxPrice=300');
  assert.ok(cheap.data.listings.every((l) => l.price <= 300));

  const search = await call('/events?q=comedy');
  assert.ok(search.data.events.some((e) => e.id === 'AHC-1127'));
});

test('FR4 price suggestion stays within face value + 30% cap', async () => {
  const { status, data } = await call('/events/RF-JW-1024/price-suggestion');
  assert.equal(status, 200);
  assert.equal(data.cap, Math.round(data.faceValue * 1.3));
  assert.ok(data.min <= data.suggested && data.suggested <= data.max && data.max <= data.cap);
});

test('FR5 demand indicator returns Low / Medium / High', async () => {
  const { data } = await call('/events/RF-JW-1024/demand');
  assert.ok(['Low', 'Medium', 'High'].includes(data.demand));
  // The level must follow the rule for the CURRENT data (sales age out after 7 days,
  // so the expected level is calculated instead of hard-coded).
  const ratio = data.recentSales / Math.max(data.activeListings, 1);
  const expected = ratio >= 1 ? 'High' : ratio >= 0.4 ? 'Medium' : 'Low';
  assert.equal(data.demand, expected, `ratio ${ratio.toFixed(2)} should give ${expected}`);
});

test('FR3 seller creates a listing; price above the cap is rejected', async () => {
  sellerToken = await login('demo@tixhub.test');
  const { data: suggestion } = await call('/events/DSC-1028/price-suggestion');

  const tooHigh = new FormData();
  Object.entries({ eventId: 'DSC-1028', stand: 'Courtside', section: 'A', row: 'B', seatStart: '1', seatEnd: '2', quantity: '2', price: String(suggestion.cap + 1) }).forEach(([k, v]) => tooHigh.append(k, v));
  const rejected = await call('/tickets', { method: 'POST', formData: tooHigh, token: sellerToken });
  assert.equal(rejected.status, 400);

  const form = new FormData();
  Object.entries({ eventId: 'DSC-1028', stand: 'Courtside', section: 'A', row: 'B', seatStart: '1', seatEnd: '2', quantity: '2', price: String(suggestion.suggested) }).forEach(([k, v]) => form.append(k, v));
  form.append('ticketFile', new Blob(['%PDF-1.4 test'], { type: 'application/pdf' }), 'ticket.pdf');
  const created = await call('/tickets', { method: 'POST', formData: form, token: sellerToken });
  assert.equal(created.status, 201);
  assert.equal(created.data.listing.status, 'Active');
  newListingId = created.data.listing.id;

  const mine = await call('/tickets/mine', { token: sellerToken });
  assert.ok(mine.data.listings.some((l) => l.id === newListingId));
});

test('FR6 Trust Score is visible on listings and has a breakdown', async () => {
  const { data } = await call('/events/RF-JW-1024/tickets');
  assert.ok(data.listings.every((l) => typeof l.trustScore === 'number'));
  const trust = await call('/sellers/seller-ar/trust-score');
  assert.ok(trust.data.score >= 0 && trust.data.score <= 100);
  assert.deepEqual(trust.data.weights, { rating: 0.5, delivery: 0.3, experience: 0.2 });
  const newSeller = await call('/sellers/seller-new/trust-score');
  assert.equal(newSeller.data.score, null, 'new seller has no score yet');
});

let orderReference;

test('FR7 buyer purchases a ticket; the same ticket cannot be sold twice', async () => {
  const own = await call('/orders', { method: 'POST', body: { ticketId: newListingId }, token: sellerToken });
  assert.equal(own.status, 400, 'seller cannot buy own listing');

  const bought = await call('/orders', { method: 'POST', body: { ticketId: newListingId, cardNumber: '4242424242424242' }, token: buyerToken });
  assert.equal(bought.status, 201);
  assert.equal(bought.data.order.orderStatus, 'confirmed');
  orderReference = bought.data.order.orderReference;

  const again = await call('/orders', { method: 'POST', body: { ticketId: newListingId }, token: await login('buyer@tixhub.test') });
  assert.equal(again.status, 409, 'sold ticket cannot be bought again');

  const mine = await call('/orders/mine', { token: buyerToken });
  assert.ok(mine.data.orders.some((o) => o.orderReference === orderReference));
});

test('FR8 review only after delivery, only once, and it updates the Trust Score', async () => {
  const early = await call('/reviews', { method: 'POST', body: { orderReference, rating: 5 }, token: buyerToken });
  assert.equal(early.status, 400, 'cannot review before delivery');

  const before = (await call('/sellers/seller-current/trust-score')).data;
  const delivered = await call(`/orders/${orderReference}/status`, { method: 'PATCH', body: { status: 'delivered' }, token: buyerToken });
  assert.equal(delivered.data.order.orderStatus, 'delivered');

  const review = await call('/reviews', { method: 'POST', body: { orderReference, rating: 1, comment: 'Test review' }, token: buyerToken });
  assert.equal(review.status, 201);
  assert.ok(review.data.seller.trustScore < before.score || before.score === null, 'a 1-star review lowers the score');

  const twice = await call('/reviews', { method: 'POST', body: { orderReference, rating: 5 }, token: buyerToken });
  assert.equal(twice.status, 409);
});

// ---------- Account, settings and email (added 15 Nov 2026) ----------
const waitForEmail = async (token, kind) => {
  for (let i = 0; i < 20; i += 1) {
    const { data } = await call('/account/emails', { token });
    const found = data.emails.find((email) => email.kind === kind);
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return null;
};

test('Account: profile is read from and saved to the database', async () => {
  const me = await call('/account', { token: buyerToken });
  assert.equal(me.status, 200);
  assert.equal(me.data.account.name, 'Test Buyer');
  assert.ok(me.data.recentOrders.length >= 1, 'recent orders come from the Orders table');

  const updated = await call('/account', { method: 'PATCH', body: { fullName: 'Test Buyer Updated', phone: '+966 511111111' }, token: buyerToken });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.account.name, 'Test Buyer Updated');

  const taken = await call('/account', { method: 'PATCH', body: { email: 'buyer@tixhub.test' }, token: buyerToken });
  assert.equal(taken.status, 409, 'cannot take another user\'s email');
});

test('Account: notification setting and payment cards', async () => {
  const off = await call('/account/settings', { method: 'PATCH', body: { notifyEmail: false }, token: buyerToken });
  assert.equal(off.data.account.notifyEmail, false);
  const on = await call('/account/settings', { method: 'PATCH', body: { notifyEmail: true }, token: buyerToken });
  assert.equal(on.data.account.notifyEmail, true);
  const cards = await call('/account/payment-cards', { token: buyerToken });
  assert.ok(cards.data.cards.some((card) => card.last4 === '4242'), 'only last 4 digits are stored');
});

test('Emails: welcome, order, sale and review emails are created', async () => {
  assert.ok(await waitForEmail(buyerToken, 'welcome'), 'welcome email after register');
  assert.ok(await waitForEmail(buyerToken, 'orderConfirmed'), 'order confirmation to buyer');
  assert.ok(await waitForEmail(buyerToken, 'orderDelivered'), 'rate-your-seller email');
  assert.ok(await waitForEmail(sellerToken, 'ticketSold'), 'ticket sold email to seller');
  assert.ok(await waitForEmail(sellerToken, 'newReview'), 'new review email to seller');
  assert.ok(await waitForEmail(sellerToken, 'listingLive'), 'listing live email to seller');
});

test('Account: change password, then delete account', async () => {
  const wrong = await call('/account/password', { method: 'PATCH', body: { currentPassword: 'nope12345', newPassword: 'Another123' }, token: buyerToken });
  assert.equal(wrong.status, 400);
  const changed = await call('/account/password', { method: 'PATCH', body: { currentPassword: 'Secret123', newPassword: 'Another123' }, token: buyerToken });
  assert.equal(changed.status, 200);
  assert.ok(await waitForEmail(buyerToken, 'passwordChanged'), 'security email');
  const me = await call('/account', { token: buyerToken });
  const relogin = await call('/auth/login', { method: 'POST', body: { email: me.data.account.email, password: 'Another123' } });
  assert.equal(relogin.status, 200, 'new password works');

  const del = await call('/account', { method: 'DELETE', body: { password: 'Another123' }, token: buyerToken });
  assert.equal(del.status, 200);
  const after = await call('/auth/login', { method: 'POST', body: { email: me.data.account.email, password: 'Another123' } });
  assert.equal(after.status, 401, 'deleted account cannot log in');
});

test('Feedback form: questions, validation, and saving a response', async () => {
  const { data } = await call('/feedback/questions');
  assert.equal(data.questions.length, 10);
  const missing = await call('/feedback', { method: 'POST', body: { overall: 5, ratings: {} } });
  assert.equal(missing.status, 400, 'all questions must be answered');
  const ratings = Object.fromEntries(data.questions.map((q) => [q.id, 4]));
  const saved = await call('/feedback', { method: 'POST', body: { name: 'Tester', role: 'Student', device: 'Phone', tasksTried: ['Buy a ticket'], ratings, overall: 5, likedMost: 'Trust Score' } });
  assert.equal(saved.status, 201);
  const [rows] = await sequelize.query('SELECT COUNT(*)::int AS n FROM "Feedback" WHERE name = \'Tester\'');
  assert.ok(rows[0].n >= 1);
  await sequelize.query('DELETE FROM "Feedback" WHERE name = \'Tester\'');
});
