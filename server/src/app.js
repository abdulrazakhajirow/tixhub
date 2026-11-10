const express = require('express');
const cors = require('cors');
const { router: eventsRouter } = require('./routes/events');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',') }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'tixhub-api' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', eventsRouter);
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/sellers', require('./routes/sellers'));

app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
