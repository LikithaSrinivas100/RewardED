const mongoose = require('mongoose');

const redemptionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  offer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer',
    required: true
  },
  pointsSpent: {
    type: Number,
    required: true
  },
  redeemedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Redemption', redemptionSchema);
