// Feedback report for Chapter 5 (user acceptance testing).
// Run: npm run feedback:report   → prints a summary and writes feedback-results.csv
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const fs = require('fs');
const path = require('path');
const { sequelize, Feedback } = require('../models');
const { QUESTIONS, TASKS } = require('../services/feedbackQuestions');

const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

(async () => {
  const rows = await Feedback.findAll({ order: [['createdAt', 'ASC']] });
  console.log(`TixHub feedback report — ${rows.length} response(s)\n`);
  if (!rows.length) { await sequelize.close(); return; }

  const average = (values) => (values.reduce((a, b) => a + b, 0) / values.length);
  console.log('Question'.padEnd(78) + 'Mean  Agree(4-5)');
  for (const question of QUESTIONS) {
    const values = rows.map((row) => row.ratings[question.id]);
    const agree = values.filter((value) => value >= 4).length;
    console.log(`${question.text.padEnd(78)}${average(values).toFixed(2)}  ${Math.round((agree / values.length) * 100)}%`);
  }
  console.log(`\nOverall rating: ${average(rows.map((row) => row.overall)).toFixed(2)} / 5`);
  console.log('\nTasks tried:');
  for (const task of TASKS) console.log(`  ${task}: ${rows.filter((row) => (row.tasksTried || []).includes(task)).length}`);
  for (const [label, key] of [['Liked most', 'likedMost'], ['Improve', 'improve'], ['Problems', 'problems']]) {
    const comments = rows.map((row) => row[key]).filter(Boolean);
    if (comments.length) console.log(`\n${label}:\n${comments.map((c) => `  - ${c}`).join('\n')}`);
  }

  const header = ['id', 'date', 'name', 'role', 'device', 'tasksTried', ...QUESTIONS.map((q) => q.id), 'overall', 'likedMost', 'improve', 'problems'];
  const lines = [header.join(',')].concat(rows.map((row) => [
    row.id, row.createdAt.toISOString(), row.name, row.role, row.device, (row.tasksTried || []).join('; '),
    ...QUESTIONS.map((q) => row.ratings[q.id]), row.overall, row.likedMost, row.improve, row.problems,
  ].map(csvCell).join(',')));
  const file = path.resolve(__dirname, '../../../feedback-results.csv');
  fs.writeFileSync(file, `﻿${lines.join('\r\n')}\r\n`);
  console.log(`\nSaved: ${file} (open in Excel)`);
  await sequelize.close();
})();
