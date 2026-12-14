const express = require('express');
const router = express.Router();
const Inquiry = require('../models/Inquiry');

// GET /api/inquiries - list all inquiries
router.get('/', async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch inquiries', details: err.message });
  }
});

// POST /api/inquiries - submit a new inquiry
router.post('/', async (req, res) => {
  try {
    const inquiry = new Inquiry(req.body);
    const saved = await inquiry.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: 'Failed to submit inquiry', details: err.message });
  }
});

// PATCH /api/inquiries/:id - update inquiry status
router.patch('/:id', async (req, res) => {
  try {
    const updated = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Inquiry not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update inquiry', details: err.message });
  }
});

module.exports = router;
