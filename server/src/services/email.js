// Email notifications.
// Every email is saved in the EmailMessages table, so it always appears in the
// user's TixHub inbox (Settings page). If SMTP_USER and SMTP_PASS are set in
// .env (e.g. a Gmail App Password), the same email is also delivered for real.
const nodemailer = require('nodemailer');
const { EmailMessage, User } = require('../models');

let transporter = null;

function smtpConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter() {
  if (!smtpConfigured()) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 465;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

const SIGNATURE = '\n\n— TixHub, the trusted ticket resale marketplace';

const templates = {
  welcome: ({ name }) => ({
    subject: 'Welcome to TixHub',
    body: `Hi ${name},\n\nYour TixHub account is ready. You can now buy verified resale tickets and sell your own tickets from the same account.\n\nEvery seller has a Trust Score based on buyer ratings, delivery record and completed sales, so you always know who you are buying from.`,
  }),
  orderConfirmed: ({ name, reference, event, date, seat, total, seller }) => ({
    subject: `Order confirmed: ${event} (${reference})`,
    body: `Hi ${name},\n\nYour payment was confirmed.\n\nOrder: ${reference}\nEvent: ${event}\nDate: ${date}\nSeats: ${seat}\nSeller: ${seller}\nTotal paid: SAR ${total}\n\nThe seller is now transferring your ticket. When you receive it, open My Tickets and click "Confirm received".`,
  }),
  ticketSold: ({ name, reference, event, seat, price, fee }) => ({
    subject: `Your ticket sold: ${event}`,
    body: `Hi ${name},\n\nGood news, your listing was bought.\n\nOrder: ${reference}\nEvent: ${event}\nSeats: ${seat}\nSale price: SAR ${price}\nMarketplace fee: SAR ${fee}\nYou receive: SAR ${price - fee}\n\nPlease transfer the ticket to the buyer as soon as possible. Fast delivery improves your Trust Score.`,
  }),
  listingLive: ({ name, reference, event, price, cap }) => ({
    subject: `Your listing is live: ${event}`,
    body: `Hi ${name},\n\nYour ticket listing ${reference} for ${event} passed the automated checks and is now visible to buyers.\n\nAsking price: SAR ${price} (maximum allowed SAR ${cap}).`,
  }),
  orderDelivered: ({ name, reference, event }) => ({
    subject: `Ticket received: please rate your seller (${reference})`,
    body: `Hi ${name},\n\nYou confirmed that you received your ticket for ${event}. Enjoy the event!\n\nPlease take a moment to rate the seller in My Tickets > Rate seller. Your rating updates the seller's Trust Score and helps other buyers.`,
  }),
  saleDelivered: ({ name, reference, event, trustScore }) => ({
    subject: `Delivery confirmed for order ${reference}`,
    body: `Hi ${name},\n\nThe buyer confirmed they received the ticket for ${event}. This sale now counts towards your delivery record.\n\nYour Trust Score is now ${trustScore ?? 'being calculated'}/100.`,
  }),
  orderCancelled: ({ name, reference, event }) => ({
    subject: `Order cancelled: ${reference}`,
    body: `Hi ${name},\n\nOrder ${reference} for ${event} was cancelled by the seller. You will not be charged for this order.`,
  }),
  newReview: ({ name, rating, comment, trustScore }) => ({
    subject: `You received a ${rating}-star review`,
    body: `Hi ${name},\n\nA buyer rated you ${rating} out of 5.${comment ? `\n\n"${comment}"` : ''}\n\nYour Trust Score is now ${trustScore ?? 'being calculated'}/100.`,
  }),
  passwordChanged: ({ name }) => ({
    subject: 'Your TixHub password was changed',
    body: `Hi ${name},\n\nThe password for your TixHub account was just changed. If this was not you, reset your password immediately.`,
  }),
  profileUpdated: ({ name }) => ({
    subject: 'Your TixHub profile was updated',
    body: `Hi ${name},\n\nYour account details (name, email or phone) were updated. If this was not you, change your password.`,
  }),
};

// Create (and optionally deliver) one email. Never throws: emails must not
// break the purchase, listing or review that triggered them.
async function sendEmail(userOrId, kind, data = {}) {
  try {
    const user = typeof userOrId === 'object' ? userOrId : await User.findByPk(userOrId);
    if (!user || user.deletedAt) return null;
    const { subject, body } = templates[kind]({ name: user.fullName, ...data });
    const muted = user.notifyEmail === false && kind !== 'passwordChanged';

    const message = await EmailMessage.create({
      userId: user.id,
      toEmail: user.email,
      kind,
      subject,
      body: body + SIGNATURE,
      status: muted ? 'muted' : 'saved',
    });

    const smtp = muted ? null : getTransporter();
    if (smtp) {
      try {
        await smtp.sendMail({
          from: process.env.EMAIL_FROM || process.env.SMTP_USER,
          to: user.email,
          subject,
          text: body + SIGNATURE,
        });
        message.status = 'sent';
      } catch (error) {
        message.status = 'failed';
        message.error = String(error.message).slice(0, 300);
        console.warn(`[email] could not deliver "${subject}" to ${user.email}: ${error.message}`);
      }
      await message.save();
    }
    return message;
  } catch (error) {
    console.warn('[email] could not create email:', error.message);
    return null;
  }
}

// Fire-and-forget helper used after a request has already succeeded.
function queueEmail(userOrId, kind, data) {
  setImmediate(() => { sendEmail(userOrId, kind, data); });
}

module.exports = { sendEmail, queueEmail, smtpConfigured, templates };
