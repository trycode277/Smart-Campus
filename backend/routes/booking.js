const express = require('express');
const Booking = require('../models/Booking');
const Resource = require('../models/Resource');
const router = express.Router();

// POST /api/book
router.post('/book', async (req, res) => {
  try {
    const { resourceId, date, time, users, userId } = req.body;

    // Validate resource exists
    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }

    // Conflict detection: same resource + date + time
    const conflict = await Booking.findOne({
      resource: resourceId,
      date,
      time,
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        error: `Conflict: ${resource.name} is already booked on ${date} at ${time}`,
      });
    }

    // Check capacity
    if (users > resource.capacity) {
      return res.status(400).json({
        success: false,
        error: `Exceeds capacity: ${resource.name} can hold max ${resource.capacity} people`,
      });
    }

    // Create booking
    const booking = new Booking({
      resource: resourceId,
      date,
      time,
      users,
      bookedBy: userId,
    });
    await booking.save();

    // Optimization: underutilization warning
    let optimization = null;
    if (users < resource.capacity / 2) {
      optimization = `Underutilized: Only ${users}/${resource.capacity} seats used. Consider a smaller room.`;
    }

    res.status(201).json({
      success: true,
      message: 'Booking confirmed',
      booking: {
        id: booking._id,
        resource: resource.name,
        resourceType: resource.type,
        date: booking.date,
        time: booking.time,
        users: booking.users,
      },
      optimization,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// GET /api/bookings
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('resource', 'name type capacity')
      .populate('bookedBy', 'email role')
      .sort({ createdAt: -1 });

    // Add optimization info to each booking
    const enrichedBookings = bookings.map((b) => {
      const bObj = b.toObject();
      if (b.resource && b.users < b.resource.capacity / 2) {
        bObj.utilization = 'underutilized';
      } else {
        bObj.utilization = 'optimal';
      }
      return bObj;
    });

    res.json({ success: true, bookings: enrichedBookings });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
