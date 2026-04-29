const express = require('express');
const Resource = require('../models/Resource');
const router = express.Router();

// POST /api/addResource
router.post('/addResource', async (req, res) => {
  try {
    const { name, type, capacity } = req.body;

    const resource = new Resource({ name, type, capacity });
    await resource.save();

    res.status(201).json({
      success: true,
      message: 'Resource added successfully',
      resource,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// GET /api/resources
router.get('/resources', async (req, res) => {
  try {
    const resources = await Resource.find().sort({ name: 1 });
    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
