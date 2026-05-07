const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product ka naam zaroor dein'],
    trim: true
  },

  // ── Frontend sirf 'Pipe' ya 'Chader' bhejta hai ──
  category: {
    type: String,
    enum: ['Pipe', 'Chader', 'Rods', 'Sheets', 'Angles', 'Pipes', 'Bars', 'Channels', 'Beams', 'Wire', 'Hardware', 'Other'],
    default: 'Other'
  },

  unit: {
    type: String,
    enum: ['feet', 'meter', 'piece', 'kg', 'set', 'bundle', 'ton'],
    required: [true, 'Unit zaroor select karein']
  },

  price: {
    type: Number,
    required: [true, 'Price zaroor dein'],
    min: [0, 'Price 0 se kam nahi ho sakta']
  },

  stock: {
    type: Number,
    default: 0,
    min: [0, 'Stock 0 se kam nahi ho sakta']
  },

  // ── Purane fields (as-is) ──
  size:   { type: String, default: '' },
  weight: { type: Number, default: 0, min: 0 },
  length: { type: String, default: '' },
  minQty: { type: Number, default: 1 },

  // ── Naye Pipe fields ──
  inch1:      { type: String, default: '' },
  inch2:      { type: String, default: '' },
  gauge:      { type: String, default: '' },
  basePrice:  { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },

  // ── Naya Chader field ──
  subType: {
    type: String,
    enum: ['Dana', 'Angle Pari', 'Plain Sheet', 'Topi Sheet', 'MS Sheet', ''],
    default: ''
  },

}, {
  timestamps: true
});

productSchema.virtual('stockValue').get(function () {
  return this.price * this.stock;
});

productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
