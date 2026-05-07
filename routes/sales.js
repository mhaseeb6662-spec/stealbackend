const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);

// ─── GET /api/sales ───────────────────────────────────────────────────────────
// Admin: saari sales dekhe | Staff: sirf apni
router.get('/', async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'staff') {
      filter.staff = req.user.id;
    }

    const sales = await Sale.find(filter)
      .populate('product', 'name unit size weight')
      .populate('staff', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: sales.length, sales });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/sales ──────────────────────────────────────────────────────────
// Naya sale (admin + staff dono)
router.post('/', async (req, res) => {
  try {
    const { invoice, date, customer, productId, qty, rate } = req.body;

    if (!customer || !productId || !qty || !rate) {
      return res.status(400).json({ success: false, message: 'Customer, product, qty aur rate zaroor hain' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product nahi mila' });

    // ─── Stock check ─────────────────────────────────────────────────────
    if (product.stock < Number(qty)) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock! Available: ${product.stock} ${product.unit}`
      });
    }

    // Sale save karo
    const sale = await Sale.create({
      invoice: invoice || `INV-${Date.now()}`,
      date: date || new Date().toISOString().slice(0, 10),
      customer,
      product: productId,
      productName: product.name,
      qty: Number(qty),
      rate: Number(rate),
      staff: req.user.id,
      staffEmail: req.user.email
    });

    // ✅ Stock automatically kam ho jayegi
    product.stock = Math.max(0, product.stock - Number(qty));
    await product.save();

    res.status(201).json({
      success: true,
      message: `Invoice ban gaya! ${product.name} ki ${qty} ${product.unit} sell hui.`,
      sale: await sale.populate('product', 'name unit size weight'),
      remainingStock: product.stock
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/sales/:id ───────────────────────────────────────────────────────
// Single sale / invoice detail
router.get('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('product', 'name unit size weight category')
      .populate('staff', 'name email');

    if (!sale) return res.status(404).json({ success: false, message: 'Sale nahi mili' });

    // Staff sirf apni sale dekh sakta
    if (req.user.role === 'staff' && sale.staff._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Aap is invoice ko nahi dekh sakte' });
    }

    res.json({ success: true, sale });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/sales/:id ───────────────────────────────────────────────────────
// Sale edit (sirf admin)
router.put('/:id', adminOnly, async (req, res) => {
  try {
    const old = await Sale.findById(req.params.id);
    if (!old) return res.status(404).json({ success: false, message: 'Sale nahi mili' });

    const { qty, rate, customer, productId } = req.body;

    // Purani quantity stock mein wapas karo
    const oldProduct = await Product.findById(old.product);
    if (oldProduct) {
      oldProduct.stock += old.qty;
      await oldProduct.save();
    }

    // Naya product se stock kato
    const newProductId = productId || old.product;
    const newProduct = await Product.findById(newProductId);
    if (newProduct) {
      if (newProduct.stock < Number(qty)) {
        // Wapas purani qty restore karo
        if (oldProduct) { oldProduct.stock -= old.qty; await oldProduct.save(); }
        return res.status(400).json({ success: false, message: `Insufficient stock! Available: ${newProduct.stock}` });
      }
      newProduct.stock = Math.max(0, newProduct.stock - Number(qty));
      await newProduct.save();
    }

    const updated = await Sale.findByIdAndUpdate(
      req.params.id,
      {
        customer: customer || old.customer,
        product: newProductId,
        productName: newProduct?.name || old.productName,
        qty: Number(qty),
        rate: Number(rate || old.rate),
        total: Number(qty) * Number(rate || old.rate)
      },
      { new: true }
    );

    res.json({ success: true, message: 'Sale update ho gayi!', sale: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/sales/:id ────────────────────────────────────────────────────
// Sale delete (sirf admin)
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ success: false, message: 'Sale nahi mili' });

    // Stock wapas karo
    const product = await Product.findById(sale.product);
    if (product) {
      product.stock += sale.qty;
      await product.save();
    }

    await sale.deleteOne();
    res.json({ success: true, message: 'Sale delete ho gayi aur stock restore ho gayi!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
