const express = require('express');
const cors = require('cors');
const { router: eventsRouter } = require('./routes/events');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
// Behind the Vite proxy / Cloudflare tunnel, read the real visitor IP for rate limiting.
app.set('trust proxy', true);

app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',') }));
app.use(express.json({ limit: '1mb' }));
// Profile photos are public; ticket files in uploads/ are NOT served.
app.use('/api/uploads/avatars', express.static(require('path').resolve(__dirname, '../uploads/avatars')));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'tixhub-api' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', eventsRouter);
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/sellers', require('./routes/sellers'));
app.use('/api/account', require('./routes/account'));
app.use('/api/feedback', require('./routes/feedback'));

app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
