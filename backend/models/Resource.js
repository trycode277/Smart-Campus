const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Resource name is required'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['classroom', 'lab', 'hall'],
    required: [true, 'Resource type is required'],
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: 1,
  },
});

module.exports = mongoose.model('Resource', resourceSchema);
