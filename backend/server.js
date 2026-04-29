const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const resourceRoutes = require('./routes/resource');
const bookingRoutes = require('./routes/booking');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api', authRoutes);
app.use('/api', resourceRoutes);
app.use('/api', bookingRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'Smart Campus API is running' });
});

// Connect to MongoDB and start server
mongoose
  .connect('mongodb://127.0.0.1:27017/campusDB')
  .then(() => {
    console.log('✅ Connected to MongoDB (campusDB)');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
