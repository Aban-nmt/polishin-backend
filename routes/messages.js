const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

const sendNotification = async (msg) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({
    from: `"PoliShin" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_TO,
    subject: `📩 پیام جدید از ${msg.name}`,
    html: `
      <div dir="rtl" style="font-family:Tahoma,Arial;max-width:520px;background:#0a0a0a;color:#f0f0f0;padding:32px;border-radius:12px">
        <h2 style="color:#c8a84b;margin-top:0">پیام جدید — PoliShin</h2>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:8px 0;color:#888;width:120px">نام</td><td style="color:#f0f0f0">${msg.name}</td></tr>
          <tr><td style="padding:8px 0;color:#888">تلفن</td><td style="color:#c8a84b">${msg.phone}</td></tr>
          <tr><td style="padding:8px 0;color:#888">کسب‌وکار</td><td style="color:#f0f0f0">${msg.business || '—'}</td></tr>
          <tr><td style="padding:8px 0;color:#888;vertical-align:top">پیام</td><td style="color:#f0f0f0">${msg.message || '—'}</td></tr>
        </table>
      </div>
    `,
  });
};

// POST /api/messages — public contact form
router.post('/', [
  body('name').notEmpty().trim().withMessage('نام الزامی است'),
  body('phone').notEmpty().trim().withMessage('شماره تماس الزامی است'),
], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ success: false, errors: errs.array() });

  try {
    const msg = await Message.create({
      name:     req.body.name,
      phone:    req.body.phone,
      business: req.body.business || '',
      message:  req.body.message || '',
      ip:       req.ip,
    });

    sendNotification(msg).catch(() => {});

    res.status(201).json({ success: true, message: 'پیام شما با موفقیت ارسال شد' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// GET /api/messages — protected
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, unread } = req.query;
    const filter = {};
    if (unread === 'true') filter.isRead = false;

    const [total, unreadCount, messages] = await Promise.all([
      Message.countDocuments(filter),
      Message.countDocuments({ isRead: false }),
      Message.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
    ]);

    res.json({ success: true, total, unreadCount, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// PUT /api/messages/:id/read — protected
router.put('/:id/read', protect, async (req, res) => {
  try {
    await Message.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// DELETE /api/messages/:id — protected
router.delete('/:id', protect, async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'پیام حذف شد' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

module.exports = router;
