const express = require('express');
const router = express.Router();
const Car = require('../models/Car');

// GET /api/cars - list all cars with optional filters
router.get('/', async (req, res) => {
  try {
    const { search, make, fuelType, transmission, status, featured } = req.query;
    const filter = {};

    if (make && make !== 'All') filter.make = make;
    if (fuelType && fuelType !== 'All') filter.fuelType = fuelType;
    if (transmission && transmission !== 'All') filter.transmission = transmission;
    if (status && status !== 'All') filter.status = status;
    if (featured === 'true') filter.featured = true;

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ title: regex }, { make: regex }, { model: regex }, { city: regex }];
    }

    const cars = await Car.find(filter).sort({ featured: -1, createdAt: -1 });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cars', details: err.message });
  }
});

// GET /api/cars/:id - get single car
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ error: 'Car not found' });
    res.json(car);
  } catch (err) {
    res.status(400).json({ error: 'Invalid car ID', details: err.message });
  }
});

// POST /api/cars - create a new car listing
router.post('/', async (req, res) => {
  try {
    const car = new Car(req.body);
    const saved = await car.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create car', details: err.message });
  }
});

// PATCH /api/cars/:id - update car
router.patch('/:id', async (req, res) => {
  try {
    const updated = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: 'Car not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update car', details: err.message });
  }
});

// DELETE /api/cars/:id - delete car
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Car.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Car not found' });
    res.json({ message: 'Car deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Failed to delete car', details: err.message });
  }
});

module.exports = router;
