// Data acceptance test (report section 5.6).
// Sends valid and invalid inputs to the running API and checks each one is
// accepted or rejected correctly. Run with the API running: npm run test:data
const BASE = process.env.API_URL || 'http://localhost:5000/api';

async function call(path, { method = 'GET', body, token, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(BASE + path, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

const results = [];
async function check(id, area, input, valid, expectStatus, request) {
  const { status, data } = await request();
  const ok = Array.isArray(expectStatus) ? expectStatus.includes(status) : status === expectStatus;
  results.push({ id, area, input, valid, expected: expectStatus, status, ok, message: data.message || '' });
  return data;
}

function listingForm(fields, file) {
  const form = new FormData();
  Object.entries({ eventId: 'DSC-1028', stand: 'Courtside', section: 'A', row: 'B', seatStart: '1', seatEnd: '2', quantity: '2', ...fields })
    .forEach(([k, v]) => v !== undefined && form.append(k, v));
  if (file) form.append('ticketFile', file.blob, file.name);
  return form;
}

(async () => {
  const stamp = Date.now();
  const email = `dv${stamp}@example.com`;

  // Registration
  const reg = await check('DV-01', 'Register', 'All fields valid', true, 201, () => call('/auth/register', { method: 'POST', body: { fullName: 'Data Tester', email, phone: '+966 500000000', password: 'Secret123' } }));
  const buyer = reg.token;
  await check('DV-02', 'Register', 'Name missing', false, 400, () => call('/auth/register', { method: 'POST', body: { fullName: '', email: `a${stamp}@x.com`, password: 'Secret123' } }));
  await check('DV-03', 'Register', 'Email "test@mail" (no domain)', false, 400, () => call('/auth/register', { method: 'POST', body: { fullName: 'A', email: 'test@mail', password: 'Secret123' } }));
  await check('DV-04', 'Register', 'Password "abc12" (too short)', false, 400, () => call('/auth/register', { method: 'POST', body: { fullName: 'A', email: `b${stamp}@x.com`, password: 'abc12' } }));
  await check('DV-05', 'Register', 'Password "abcdefgh" (no number)', false, 400, () => call('/auth/register', { method: 'POST', body: { fullName: 'A', email: `c${stamp}@x.com`, password: 'abcdefgh' } }));
  await check('DV-06', 'Register', 'Email already registered', false, 409, () => call('/auth/register', { method: 'POST', body: { fullName: 'A', email, password: 'Secret123' } }));

  // Login
  await check('DV-07', 'Login', 'Correct email and password', true, 200, () => call('/auth/login', { method: 'POST', body: { email, password: 'Secret123' } }));
  await check('DV-08', 'Login', 'Wrong password', false, 401, () => call('/auth/login', { method: 'POST', body: { email, password: 'Wrong1234' } }));
  await check('DV-09', 'Login', 'Email not registered', false, 401, () => call('/auth/login', { method: 'POST', body: { email: `none${stamp}@x.com`, password: 'Secret123' } }));

  // Listing
  const seller = (await call('/auth/login', { method: 'POST', body: { email: 'demo@tixhub.test', password: 'Password123' } })).data.token;
  const { data: price } = await call('/events/DSC-1028/price-suggestion');
  const pdf = { blob: new Blob(['%PDF-1.4 test'], { type: 'application/pdf' }), name: 'ticket.pdf' };
  const listing = await check('DV-10', 'Sell', `Valid listing, price SAR ${price.suggested}, PDF file`, true, 201, () => call('/tickets', { method: 'POST', form: listingForm({ price: String(price.suggested) }, pdf), token: seller }));
  await check('DV-11', 'Sell', 'Quantity 0', false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ quantity: '0', price: '400' }), token: seller }));
  await check('DV-12', 'Sell', 'Quantity 9 (max 8)', false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ quantity: '9', price: '400' }), token: seller }));
  await check('DV-13', 'Sell', 'Price 0', false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ price: '0' }), token: seller }));
  await check('DV-14', 'Sell', 'Price "abc" (not a number)', false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ price: 'abc' }), token: seller }));
  await check('DV-15', 'Sell', `Price SAR ${price.cap + 1} (above cap SAR ${price.cap})`, false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ price: String(price.cap + 1) }), token: seller }));
  await check('DV-16', 'Sell', 'Ticket file is an .exe program', false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ price: '400' }, { blob: new Blob(['MZ'], { type: 'application/x-msdownload' }), name: 'virus.exe' }), token: seller }));
  await check('DV-17', 'Sell', 'Ticket file 6 MB (max 5 MB)', false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ price: '400' }, { blob: new Blob([new Uint8Array(6 * 1024 * 1024)], { type: 'application/pdf' }), name: 'big.pdf' }), token: seller }));
  await check('DV-18', 'Sell', 'Not logged in', false, 401, () => call('/tickets', { method: 'POST', form: listingForm({ price: '400' }) }));
  await check('DV-19', 'Sell', 'New event without venue or date', false, 400, () => call('/tickets', { method: 'POST', form: listingForm({ eventId: '', title: 'My Event', city: 'Riyadh', originalPrice: '200', price: '200' }), token: seller }));

  // Purchase
  const listingId = listing.listing?.id;
  const order = await check('DV-20', 'Buy', 'Valid purchase with test card', true, 201, () => call('/orders', { method: 'POST', body: { ticketId: listingId, cardNumber: '4242424242424242' }, token: buyer }));
  await check('DV-21', 'Buy', 'Ticket ID does not exist', false, 404, () => call('/orders', { method: 'POST', body: { ticketId: 'NOPE-123' }, token: buyer }));
  await check('DV-22', 'Buy', 'Ticket already sold', false, 409, () => call('/orders', { method: 'POST', body: { ticketId: listingId }, token: buyer }));
  const { data: own } = await call('/tickets', { method: 'POST', form: listingForm({ price: String(price.suggested) }), token: seller });
  await check('DV-23', 'Buy', 'Seller buys own listing', false, 400, () => call('/orders', { method: 'POST', body: { ticketId: own.listing.id }, token: seller }));
  await check('DV-24', 'Buy', 'No ticket selected', false, 400, () => call('/orders', { method: 'POST', body: {}, token: buyer }));

  // Review
  const ref = order.order?.orderReference;
  await check('DV-25', 'Review', 'Before ticket is delivered', false, 400, () => call('/reviews', { method: 'POST', body: { orderReference: ref, rating: 5 }, token: buyer }));
  await call(`/orders/${ref}/status`, { method: 'PATCH', body: { status: 'delivered' }, token: buyer });
  await check('DV-26', 'Review', 'Rating 0', false, 400, () => call('/reviews', { method: 'POST', body: { orderReference: ref, rating: 0 }, token: buyer }));
  await check('DV-27', 'Review', 'Rating 6', false, 400, () => call('/reviews', { method: 'POST', body: { orderReference: ref, rating: 6 }, token: buyer }));
  await check('DV-28', 'Review', 'Rating 3.5', false, 400, () => call('/reviews', { method: 'POST', body: { orderReference: ref, rating: 3.5 }, token: buyer }));
  await check('DV-29', 'Review', 'Rating 5 with comment', true, 201, () => call('/reviews', { method: 'POST', body: { orderReference: ref, rating: 5, comment: 'Smooth transfer' }, token: buyer }));
  await check('DV-30', 'Review', 'Second review on same order', false, 409, () => call('/reviews', { method: 'POST', body: { orderReference: ref, rating: 5 }, token: buyer }));

  // Account
  await check('DV-31', 'Profile', 'Email "sara.com"', false, 400, () => call('/account', { method: 'PATCH', body: { email: 'sara.com' }, token: buyer }));
  await check('DV-32', 'Profile', 'Empty name', false, 400, () => call('/account', { method: 'PATCH', body: { fullName: '  ' }, token: buyer }));
  await check('DV-33', 'Profile', 'Valid name and phone', true, 200, () => call('/account', { method: 'PATCH', body: { fullName: 'Data Tester 2', phone: '+966 511111111' }, token: buyer }));
  await check('DV-34', 'Password', 'Wrong current password', false, 400, () => call('/account/password', { method: 'PATCH', body: { currentPassword: 'Nope12345', newPassword: 'Another123' }, token: buyer }));
  await check('DV-35', 'Password', 'New password "short1"', false, 400, () => call('/account/password', { method: 'PATCH', body: { currentPassword: 'Secret123', newPassword: 'short1' }, token: buyer }));
  const txt = new FormData(); txt.append('photo', new Blob(['hello'], { type: 'text/plain' }), 'photo.txt');
  await check('DV-36', 'Photo', 'Text file instead of image', false, 400, () => call('/account/avatar', { method: 'POST', form: txt, token: buyer }));

  // Feedback + search
  const { data: q } = await call('/feedback/questions');
  const all4 = Object.fromEntries(q.questions.map((x) => [x.id, 4]));
  await check('DV-37', 'Feedback', 'Questions not answered', false, 400, () => call('/feedback', { method: 'POST', body: { overall: 4, ratings: {} } }));
  await check('DV-38', 'Feedback', 'Overall rating 7', false, 400, () => call('/feedback', { method: 'POST', body: { overall: 7, ratings: all4 } }));
  const fb = await check('DV-39', 'Feedback', 'All questions answered', true, 201, () => call('/feedback', { method: 'POST', body: { name: 'DV test', overall: 4, ratings: all4 } }));
  const search = await check('DV-40', 'Search', 'Max price SAR 300', true, 200, () => call('/tickets?maxPrice=300'));
  if (!search.listings.every((l) => l.price <= 300)) results[results.length - 1].ok = false;

  // Clean up the test feedback row so it does not count as a real response.
  if (fb.id) {
    const { sequelize } = require('../src/models');
    await sequelize.query('DELETE FROM "Feedback" WHERE id = :id', { replacements: { id: fb.id } });
    await sequelize.close();
  }

  const valid = results.filter((r) => r.valid);
  const invalid = results.filter((r) => !r.valid);
  console.log('ID     | Area     | Input                                   | Exp | Got | Result | Message');
  for (const r of results) {
    console.log(`${r.id} | ${r.area.padEnd(8)} | ${r.input.slice(0, 39).padEnd(39)} | ${String(r.expected).padEnd(3)} | ${r.status} | ${r.ok ? 'PASS' : 'FAIL'}   | ${r.message}`);
  }
  console.log(`\nValid inputs accepted:   ${valid.filter((r) => r.ok).length}/${valid.length}`);
  console.log(`Invalid inputs rejected: ${invalid.filter((r) => r.ok).length}/${invalid.length}`);
  console.log(`Overall correct:         ${results.filter((r) => r.ok).length}/${results.length} (${Math.round((results.filter((r) => r.ok).length / results.length) * 100)}%)`);
  require('fs').writeFileSync(require('path').resolve(__dirname, 'data-validation-results.json'), JSON.stringify(results, null, 2));
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
