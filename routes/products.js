const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// Sab routes ke liye login zaroor
router.use(protect);

// ─── GET /api/products ────────────────────────────────────────────────────────
// Saare products dekho (admin + staff dono)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const products = await Product.find(filter).sort({ createdAt: -1 });

    res.json({ success: true, count: products.length, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/products ───────────────────────────────────────────────────────
// Naya product add karo (sirf admin)
router.post('/', adminOnly, async (req, res) => {
  try {
    const { name, category, unit, size, weight, length, price, stock } = req.body;

    if (!name || !price || !unit) {
      return res.status(400).json({ success: false, message: 'Name, price aur unit zaroor hain' });
    }

    const product = await Product.create({ name, category, unit, size, weight, length, price, stock: stock || 0 });

    res.status(201).json({ success: true, message: 'Product add ho gaya!', product });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Is naam ka product pehle se exist karta hai' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/products/:id ────────────────────────────────────────────────────
// Product update karo (sirf admin)
router.put('/:id', adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) return res.status(404).json({ success: false, message: 'Product nahi mila' });

    res.json({ success: true, message: 'Product update ho gaya!', product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/products/:id/stock ───────────────────────────────────────────
// Stock adjust karo (sirf admin)
router.patch('/:id/stock', adminOnly, async (req, res) => {
  try {
    const { type, qty } = req.body; // type: 'add' | 'remove'
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ success: false, message: 'Product nahi mila' });

    if (type === 'add') {
      product.stock += Number(qty);
    } else if (type === 'remove') {
      product.stock = Math.max(0, product.stock - Number(qty));
    }

    await product.save();
    res.json({ success: true, message: 'Stock adjust ho gaya!', product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/products/:id ─────────────────────────────────────────────────
// Product delete karo (sirf admin)
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product nahi mila' });

    res.json({ success: true, message: 'Product delete ho gaya!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
