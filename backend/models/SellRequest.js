const mongoose = require('mongoose');

const sellRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    mileage: { type: Number, default: 0 },
    expectedPrice: { type: Number, required: true },
    city: { type: String, default: 'Lahore' },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Reviewed', 'Purchased'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SellRequest', sellRequestSchema);
