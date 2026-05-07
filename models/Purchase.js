const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  invoice: {
    type: String,
    required: true,
    unique: true
  },
  date: {
    type: String,
    required: true
  },
  supplier: {
    type: String,
    required: [true, 'Supplier ka naam zaroor dein'],
    trim: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  qty: {
    type: Number,
    required: [true, 'Quantity zaroor dein'],
    min: [1, 'Quantity 1 se kam nahi ho sakti']
  },
  rate: {
    type: Number,
    required: [true, 'Rate zaroor dein'],
    min: [0, 'Rate 0 se kam nahi ho sakta']
  },
  total: {
    type: Number
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// ─── Auto calculate total ─────────────────────────────────────────────────────
purchaseSchema.pre('save', function (next) {
  this.total = this.qty * this.rate;
  next();
});

module.exports = mongoose.model('Purchase', purchaseSchema);
