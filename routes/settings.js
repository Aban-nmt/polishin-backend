const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { protect } = require('../middleware/auth');
const { upload, processImage } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// GET /api/settings — public, get all settings as key-value object
router.get('/', async (req, res) => {
  try {
    const { group } = req.query;
    const filter = group ? { group } : {};
    const settings = await Settings.find(filter);
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// GET /api/settings/grouped — public, grouped by category
router.get('/grouped', async (req, res) => {
  try {
    const settings = await Settings.find();
    const result = {};
    settings.forEach(s => {
      if (!result[s.group]) result[s.group] = {};
      result[s.group][s.key] = { value: s.value, label: s.label };
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// PUT /api/settings — protected, update multiple settings at once
router.put('/', protect, async (req, res) => {
  try {
    const { settings } = req.body; // array of { key, value, group, label }
    if (!Array.isArray(settings)) {
      return res.status(400).json({ success: false, message: 'فرمت نادرست' });
    }

    const ops = settings.map(s => ({
      updateOne: {
        filter: { key: s.key },
        update: { $set: { value: s.value, group: s.group || 'general', label: s.label || s.key } },
        upsert: true,
      }
    }));

    await Settings.bulkWrite(ops);
    res.json({ success: true, message: 'تنظیمات ذخیره شد' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// POST /api/settings/upload-image — protected, upload a site image
router.post('/upload-image', protect, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'فایلی انتخاب نشده' });

  try {
    const sharp = require('sharp');
    const key = req.body.key || 'misc_image';
    const filename = `${key}-${Date.now()}.webp`;
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    // Different sizes for different image types
    let width = 800, height = 600;
    if (key.includes('hero')) { width = 1200; height = 800; }
    if (key.includes('og')) { width = 1200; height = 630; }
    if (key.includes('logo')) { width = 400; height = 400; }

    await sharp(req.file.buffer)
      .resize(width, height, { fit: 'cover', position: 'attention' })
      .webp({ quality: 88 })
      .toFile(path.join(dir, filename));

    const urlPath = `/uploads/${filename}`;

    // Save to settings
    await Settings.findOneAndUpdate(
      { key },
      { $set: { key, value: urlPath, group: req.body.group || 'media', label: req.body.label || key } },
      { upsert: true }
    );

    res.json({ success: true, url: urlPath });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'خطا در آپلود تصویر' });
  }
});

// DELETE /api/settings/:key — protected
router.delete('/:key', protect, async (req, res) => {
  try {
    await Settings.findOneAndDelete({ key: req.params.key });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

module.exports = router;
