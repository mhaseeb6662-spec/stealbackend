const express = require('express');
const router = express.Router();
const Purchase = require('../models/Purchase');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.use(adminOnly); // Sab purchase routes sirf admin ke liye

// ─── GET /api/purchases ───────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const purchases = await Purchase.find()
      .populate('product', 'name unit')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: purchases.length, purchases });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/purchases ──────────────────────────────────────────────────────
// Naya purchase + stock automatically badh jayega
router.post('/', async (req, res) => {
  try {
    const { invoice, date, supplier, productId, qty, rate } = req.body;

    if (!supplier || !productId || !qty || !rate) {
      return res.status(400).json({ success: false, message: 'Supplier, product, qty aur rate zaroor hain' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product nahi mila' });

    // Purchase save karo
    const purchase = await Purchase.create({
      invoice: invoice || `PO-${Date.now()}`,
      date: date || new Date().toISOString().slice(0, 10),
      supplier,
      product: productId,
      productName: product.name,
      qty: Number(qty),
      rate: Number(rate),
      createdBy: req.user.id
    });

    // ✅ Stock automatically add ho jayegi
    product.stock += Number(qty);
    await product.save();

    res.status(201).json({
      success: true,
      message: `Purchase record ban gaya! Stock mein ${qty} ${product.unit} add hue.`,
      purchase,
      newStock: product.stock
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/purchases/:id ───────────────────────────────────────────────────
// Purchase edit karo (stock bhi adjust hoga)
router.put('/:id', async (req, res) => {
  try {
    const old = await Purchase.findById(req.params.id);
    if (!old) return res.status(404).json({ success: false, message: 'Purchase nahi mila' });

    const { qty, rate, supplier, productId } = req.body;
    const oldProduct = await Product.findById(old.product);

    // Purani quantity stock se wapas karo
    if (oldProduct) {
      oldProduct.stock = Math.max(0, oldProduct.stock - old.qty);
      await oldProduct.save();
    }

    // Naya product (agar badla hai)
    const newProductId = productId || old.product;
    const newProduct = await Product.findById(newProductId);

    if (newProduct) {
      newProduct.stock += Number(qty);
      await newProduct.save();
    }

    const updated = await Purchase.findByIdAndUpdate(
      req.params.id,
      {
        supplier: supplier || old.supplier,
        product: newProductId,
        productName: newProduct?.name || old.productName,
        qty: Number(qty),
        rate: Number(rate || old.rate),
        total: Number(qty) * Number(rate || old.rate)
      },
      { new: true }
    );

    res.json({ success: true, message: 'Purchase update ho gaya!', purchase: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/purchases/:id ────────────────────────────────────────────────
// Purchase delete karo (stock bhi wapas jayegi)
router.delete('/:id', async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) return res.status(404).json({ success: false, message: 'Purchase nahi mila' });

    // Stock wapas karo
    const product = await Product.findById(purchase.product);
    if (product) {
      product.stock = Math.max(0, product.stock - purchase.qty);
      await product.save();
    }

    await purchase.deleteOne();
    res.json({ success: true, message: 'Purchase delete ho gaya aur stock adjust ho gayi!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
