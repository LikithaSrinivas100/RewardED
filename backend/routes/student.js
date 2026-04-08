const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Offer = require('../models/Offer');
const Transaction = require('../models/Transaction');
const Redemption = require('../models/Redemption');

// Helper: compute level from points
const getLevel = (points) => {
  if (points >= 300) return 'Gold';
  if (points >= 100) return 'Silver';
  return 'Bronze';
};

// @route   GET /api/student/dashboard
// @access  Protected, student
router.get('/dashboard', protect, authorize('student'), async (req, res) => {
  try {
    const student = await User.findById(req.user._id).select('-password');

    const recentTransactions = await Transaction.find({ student: req.user._id })
      .populate('event', 'title pointsValue')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        name: student.name,
        totalPoints: student.totalPoints,
        level: getLevel(student.totalPoints),
        recentTransactions
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/student/offers
// @access  Protected, student
router.get('/offers', protect, authorize('student'), async (req, res) => {
  try {
    const offers = await Offer.find({ isActive: true }).populate('vendor', 'name');
    res.json({ success: true, data: offers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/student/redeem/:offerId
// @access  Protected, student
router.post('/redeem/:offerId', protect, authorize('student'), async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.offerId);
    if (!offer || !offer.isActive) {
      return res.status(404).json({ success: false, message: 'Offer not found or inactive' });
    }

    const student = await User.findById(req.user._id);
    if (student.totalPoints < offer.pointsRequired) {
      return res.status(400).json({
        success: false,
        message: `Not enough points. You need ${offer.pointsRequired - student.totalPoints} more points.`
      });
    }

    // Deduct points
    student.totalPoints -= offer.pointsRequired;
    await student.save();

    // Create redemption record
    const redemption = await Redemption.create({
      student: student._id,
      offer: offer._id,
      pointsSpent: offer.pointsRequired
    });

    res.json({
      success: true,
      data: {
        message: 'Offer redeemed successfully!',
        pointsSpent: offer.pointsRequired,
        remainingPoints: student.totalPoints,
        redemption
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/student/leaderboard
// @access  Protected, student
router.get('/leaderboard', protect, authorize('student'), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('name email totalPoints')
      .sort({ totalPoints: -1 })
      .limit(10);

    const leaderboard = students.map((s, index) => ({
      rank: index + 1,
      name: s.name,
      email: s.email,
      totalPoints: s.totalPoints,
      level: getLevel(s.totalPoints)
    }));

    res.json({ success: true, data: leaderboard });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/student/history
// @access  Protected, student
router.get('/history', protect, authorize('student'), async (req, res) => {
  try {
    const transactions = await Transaction.find({ student: req.user._id })
      .populate('event', 'title pointsValue date')
      .populate('awardedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: transactions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
