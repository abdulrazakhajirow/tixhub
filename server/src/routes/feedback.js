// POST /api/feedback  — public feedback form (login optional).
// GET  /api/feedback/questions — the questions shown on the form.
const express = require('express');
const jwt = require('jsonwebtoken');
const { Feedback } = require('../models');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { QUESTIONS, TASKS, ROLES } = require('../services/feedbackQuestions');

const router = express.Router();

// Simple protection against spam: max 30 submissions per visitor address per hour.
// Behind Netlify the visitor's address is in x-nf-client-connection-ip.
const recent = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (recent.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 30;
}

router.get('/questions', (req, res) => res.json({ questions: QUESTIONS, tasks: TASKS, roles: ROLES }));

router.post('/', asyncHandler(async (req, res) => {
  const ip = req.headers['x-nf-client-connection-ip'] || req.headers['cf-connecting-ip'] || req.ip;
  if (rateLimited(ip)) throw new ApiError(429, 'Thank you! You have already sent several responses. Please try again later.');

  const ratings = {};
  for (const question of QUESTIONS) {
    const value = Number(req.body.ratings?.[question.id]);
    if (!Number.isInteger(value) || value < 1 || value > 5) throw new ApiError(400, `Please answer: "${question.text}"`);
    ratings[question.id] = value;
  }
  const overall = Number(req.body.overall);
  if (!Number.isInteger(overall) || overall < 1 || overall > 5) throw new ApiError(400, 'Please give an overall rating from 1 to 5 stars.');

  let userId = null;
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try { userId = jwt.verify(header.slice(7), process.env.JWT_SECRET).sub; } catch { userId = null; }
  }

  const text = (value, max) => String(value || '').trim().slice(0, max) || null;
  const feedback = await Feedback.create({
    userId,
    name: text(req.body.name, 80),
    role: ROLES.includes(req.body.role) ? req.body.role : null,
    device: ['Phone', 'Laptop / PC', 'Tablet'].includes(req.body.device) ? req.body.device : null,
    tasksTried: Array.isArray(req.body.tasksTried) ? req.body.tasksTried.filter((task) => TASKS.includes(task)) : [],
    ratings,
    overall,
    likedMost: text(req.body.likedMost, 1000),
    improve: text(req.body.improve, 1000),
    problems: text(req.body.problems, 1000),
  });
  res.status(201).json({ id: feedback.id, message: 'Thank you for your feedback!' });
}));

module.exports = router;
