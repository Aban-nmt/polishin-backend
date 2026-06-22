const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Admin = require('../models/Admin');
const { protect } = require('../middleware/auth');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// POST /api/auth/login
router.post('/login', [
  body('username').notEmpty().withMessage('نام کاربری الزامی است'),
  body('password').notEmpty().withMessage('رمز عبور الزامی است'),
], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ success: false, errors: errs.array() });

  try {
    const admin = await Admin.findOne({ username: req.body.username.toLowerCase() }).select('+password');
    if (!admin || !(await admin.matchPassword(req.body.password))) {
      return res.status(401).json({ success: false, message: 'نام کاربری یا رمز اشتباه است' });
    }

    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    res.json({
      success: true,
      token: signToken(admin._id),
      admin: admin.toSafeObject(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ success: true, admin: req.admin.toSafeObject() });
});

// PUT /api/auth/password
router.put('/password', protect, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }).withMessage('رمز جدید حداقل ۸ کاراکتر باشد'),
], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ success: false, errors: errs.array() });

  try {
    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!(await admin.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({ success: false, message: 'رمز فعلی اشتباه است' });
    }
    admin.password = req.body.newPassword;
    await admin.save();
    res.json({ success: true, message: 'رمز با موفقیت تغییر کرد' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

module.exports = router;
