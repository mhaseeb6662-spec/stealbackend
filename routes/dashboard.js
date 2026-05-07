const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Purchase = require('../models/Purchase');
const Sale = require('../models/Sale');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.use(adminOnly);

// ─── GET /api/dashboard ───────────────────────────────────────────────────────
// Dashboard ke liye saari summary ek jagah
router.get('/', async (req, res) => {
  try {
    const [products, purchases, sales, staff] = await Promise.all([
      Product.find(),
      Purchase.find(),
      Sale.find().populate('staff', 'name email'),
      User.find({ role: 'staff' })
    ]);

    const totalPurchase = purchases.reduce((s, p) => s + p.total, 0);
    const totalSales    = sales.reduce((s, p) => s + p.total, 0);
    const profit        = totalSales - totalPurchase;
    const inventoryValue = products.reduce((s, p) => s + (p.price * p.stock), 0);

    const lowStock  = products.filter(p => p.stock > 0 && p.stock < 50);
    const outOfStock = products.filter(p => p.stock === 0);

    // Aaj ki sales
    const today = new Date().toISOString().slice(0, 10);
    const todaySales = sales.filter(s => s.date === today);
    const todayRevenue = todaySales.reduce((s, p) => s + p.total, 0);

    res.json({
      success: true,
      summary: {
        totalProducts: products.length,
        totalPurchase,
        totalSales,
        profit,
        inventoryValue,
        staffCount: staff.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        todayRevenue,
        todaySalesCount: todaySales.length
      },
      recentSales: sales.slice(-5).reverse(),
      recentProducts: products.slice(-8).reverse(),
      lowStockItems: lowStock.map(p => ({ id: p._id, name: p.name, stock: p.stock, unit: p.unit }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
