const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Offer title is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  pointsRequired: {
    type: Number,
    required: [true, 'Points required is required'],
    min: 0
  },
  discount: {
    type: String,
    required: [true, 'Discount description is required']
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Offer', offerSchema);
