const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema(
  {
    tableNumber: { type: Number, required: true, unique: true },
    capacity: { type: Number, default: 2 },
    qrCodeDataUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['available', 'occupied'],
      default: 'available',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Table', tableSchema);
