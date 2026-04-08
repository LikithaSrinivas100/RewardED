const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Offer = require('../models/Offer');
const Redemption = require('../models/Redemption');

// Middleware: vendor must be approved
const requireApproved = (req, res, next) => {
  if (!req.user.isApproved) {
    return res.status(403).json({ success: false, message: 'Your vendor account is pending admin approval' });
  }
  next();
};

// @route   GET /api/vendor/dashboard
// @access  Protected, vendor, approved
router.get('/dashboard', protect, authorize('vendor'), requireApproved, async (req, res) => {
  try {
    const offers = await Offer.find({ vendor: req.user._id });

    // Get redemption count for each offer
    const offersWithCount = await Promise.all(
      offers.map(async (offer) => {
        const count = await Redemption.countDocuments({ offer: offer._id });
        return {
          _id: offer._id,
          title: offer.title,
          description: offer.description,
          pointsRequired: offer.pointsRequired,
          discount: offer.discount,
          isActive: offer.isActive,
          redemptionCount: count
        };
      })
    );

    res.json({ success: true, data: offersWithCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/vendor/offers
// @access  Protected, vendor, approved
router.post('/offers', protect, authorize('vendor'), requireApproved, async (req, res) => {
  try {
    const { title, description, pointsRequired, discount } = req.body;

    if (!title || pointsRequired === undefined || pointsRequired === null || !discount) {
      return res.status(400).json({ success: false, message: 'Please provide title, points required, and discount' });
    }

    if (!Number.isInteger(Number(pointsRequired)) || Number(pointsRequired) < 0) {
      return res.status(400).json({ success: false, message: 'Points required must be a whole number (0 or greater)' });
    }

    const offer = await Offer.create({
      title,
      description,
      pointsRequired,
      discount,
      vendor: req.user._id
    });

    res.status(201).json({ success: true, data: offer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/vendor/offers/:id
// @access  Protected, vendor, approved
router.put('/offers/:id', protect, authorize('vendor'), requireApproved, async (req, res) => {
  try {
    const offer = await Offer.findOne({ _id: req.params.id, vendor: req.user._id });
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    const { title, description, pointsRequired, discount, isActive } = req.body;
    if (title !== undefined) offer.title = title;
    if (description !== undefined) offer.description = description;
    if (pointsRequired !== undefined) {
      if (!Number.isInteger(Number(pointsRequired)) || Number(pointsRequired) < 0) {
        return res.status(400).json({ success: false, message: 'Points required must be a whole number (0 or greater)' });
      }
      offer.pointsRequired = pointsRequired;
    }
    if (discount !== undefined) offer.discount = discount;
    if (isActive !== undefined) offer.isActive = isActive;

    await offer.save();

    res.json({ success: true, data: offer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/vendor/offers/:id
// @access  Protected, vendor, approved
router.delete('/offers/:id', protect, authorize('vendor'), requireApproved, async (req, res) => {
  try {
    const offer = await Offer.findOne({ _id: req.params.id, vendor: req.user._id });
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    offer.isActive = false;
    await offer.save();

    res.json({ success: true, data: { message: 'Offer deactivated successfully' } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
