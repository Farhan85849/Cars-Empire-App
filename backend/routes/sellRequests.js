const express = require('express');
const router = express.Router();
const SellRequest = require('../models/SellRequest');

router.get('/', async (req, res) => {
  try {
    const requests = await SellRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sell requests', details: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const sellRequest = new SellRequest(req.body);
    const saved = await sellRequest.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: 'Failed to submit sell request', details: err.message });
  }
});

module.exports = router;
