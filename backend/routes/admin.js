const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Event = require('../models/Event');
const Transaction = require('../models/Transaction');

// @route   GET /api/admin/students
// @access  Protected, admin
router.get('/students', protect, authorize('admin'), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email totalPoints createdAt');
    res.json({ success: true, data: students });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/admin/events
// @access  Protected, admin
router.get('/events', protect, authorize('admin'), async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json({ success: true, data: events });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/admin/events
// @access  Protected, admin
router.post('/events', protect, authorize('admin'), async (req, res) => {
  try {
    const { title, description, pointsValue, date } = req.body;

    if (!title || !pointsValue) {
      return res.status(400).json({ success: false, message: 'Please provide title and points value' });
    }

    const event = await Event.create({ title, description, pointsValue, date });
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/admin/events/:id
// @access  Protected, admin
router.delete('/events/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    await event.deleteOne();
    
    // Optional: if deleting an event, do we remove points/transactions?
    // The user's request just says "cancel or delete it from the website", which implies removing the event.
    
    res.json({ success: true, data: {} });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/admin/assign-points
// @access  Protected, admin
router.post('/assign-points', protect, authorize('admin'), async (req, res) => {
  try {
    const { studentId, eventId } = req.body;

    if (!studentId || !eventId) {
      return res.status(400).json({ success: false, message: 'Please provide studentId and eventId' });
    }

    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Add points to student
    student.totalPoints += event.pointsValue;
    await student.save();

    // Create transaction record
    const transaction = await Transaction.create({
      student: student._id,
      event: event._id,
      pointsEarned: event.pointsValue,
      awardedBy: req.user._id
    });

    res.json({
      success: true,
      data: {
        message: `${event.pointsValue} points awarded to ${student.name}`,
        transaction,
        newTotalPoints: student.totalPoints
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/admin/vendors
// @access  Protected, admin
router.get('/vendors', protect, authorize('admin'), async (req, res) => {
  try {
    const vendors = await User.find({ role: 'vendor' }).select('name email isApproved isActive createdAt');
    res.json({ success: true, data: vendors });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/admin/approve-vendor/:id
// @access  Protected, admin
router.put('/approve-vendor/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const vendor = await User.findOne({ _id: req.params.id, role: 'vendor' });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.isApproved = true;
    await vendor.save();

    res.json({ success: true, data: { message: `${vendor.name} has been approved`, vendor } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/admin/revoke-vendor/:id
// @access  Protected, admin
router.put('/revoke-vendor/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const vendor = await User.findOne({ _id: req.params.id, role: 'vendor' });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.isActive = false;
    await vendor.save();

    res.json({ success: true, data: { message: `${vendor.name} has been suspended`, vendor } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/admin/restore-vendor/:id
// @access  Protected, admin
router.put('/restore-vendor/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const vendor = await User.findOne({ _id: req.params.id, role: 'vendor' });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.isActive = true;
    await vendor.save();

    res.json({ success: true, data: { message: `${vendor.name} has been restored`, vendor } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
