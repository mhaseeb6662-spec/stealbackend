const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.use(adminOnly); // Sirf admin staff manage kar sakta

// ─── GET /api/staff ───────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const staff = await User.find({ role: 'staff' }).sort({ createdAt: -1 });
    res.json({ success: true, count: staff.length, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/staff ──────────────────────────────────────────────────────────
// Naya staff member add karo
router.post('/', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Naam, email aur password zaroor hain' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Yeh email pehle se register hai' });
    }

    const staff = await User.create({ name, email, password, role: 'staff' });

    res.status(201).json({
      success: true,
      message: `${name} staff member ban gaya!`,
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/staff/:id ───────────────────────────────────────────────────────
// Staff update karo
router.put('/:id', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const staff = await User.findById(req.params.id);

    if (!staff) return res.status(404).json({ success: false, message: 'Staff member nahi mila' });
    if (staff.role === 'admin') return res.status(403).json({ success: false, message: 'Admin ko yahan se edit nahi kar sakte' });

    if (name) staff.name = name;
    if (email) staff.email = email;
    if (password) staff.password = password; // pre('save') hash karega

    await staff.save();
    res.json({ success: true, message: 'Staff update ho gaya!', staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/staff/:id ────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const staff = await User.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member nahi mila' });
    if (staff.role === 'admin') return res.status(403).json({ success: false, message: 'Admin ko delete nahi kar sakte' });

    await staff.deleteOne();
    res.json({ success: true, message: `${staff.name} ko remove kar diya gaya` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
