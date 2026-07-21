const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('../lib/mongodb');
const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const resultsRoutes = require('./routes/results');
const leaderboardRoutes = require('./routes/leaderboard');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '1mb' }));

// Ensure DB connection before handling any request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB connection error:', err);
    res.status(500).json({ message: 'Database connection failed.' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api', authRoutes);
app.use('/api', quizRoutes);
app.use('/api', resultsRoutes);
app.use('/api', leaderboardRoutes);
app.use('/api/admin', adminRoutes);

// 404 fallback for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

module.exports = app;
