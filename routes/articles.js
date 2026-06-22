const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const Article = require('../models/Article');
const { protect } = require('../middleware/auth');
const { upload, processImage } = require('../middleware/upload');

// GET /api/articles — public list
router.get('/', async (req, res) => {
  try {
    const { category, page = 1, limit = 9 } = req.query;
    const filter = { status: 'published' };
    if (category) filter.category = category;

    const [total, articles] = await Promise.all([
      Article.countDocuments(filter),
      Article.find(filter)
        .select('-body')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / limit),
      page: Number(page),
      data: articles,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// GET /api/articles/admin/all — protected list (all statuses)
router.get('/admin/all', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = status ? { status } : {};

    const [total, articles] = await Promise.all([
      Article.countDocuments(filter),
      Article.find(filter)
        .select('-body')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
    ]);

    res.json({ success: true, total, data: articles });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// GET /api/articles/:slug — public single
router.get('/:slug', async (req, res) => {
  try {
    const article = await Article.findOne({ slug: req.params.slug, status: 'published' });
    if (!article) return res.status(404).json({ success: false, message: 'مقاله یافت نشد' });

    article.views += 1;
    await article.save({ validateBeforeSave: false });

    res.json({ success: true, data: article });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// POST /api/articles — protected create
router.post('/', protect, upload.single('image'), processImage, [
  body('title').notEmpty().withMessage('عنوان الزامی است'),
  body('summary').notEmpty().withMessage('خلاصه الزامی است'),
  body('body').notEmpty().withMessage('متن الزامی است'),
], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ success: false, errors: errs.array() });

  try {
    const article = await Article.create({
      title:    req.body.title,
      summary:  req.body.summary,
      body:     req.body.body,
      category: req.body.category,
      readTime: req.body.readTime,
      status:   req.body.status || 'published',
      image:    req.file?.urlPath || null,
    });
    res.status(201).json({ success: true, data: article });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// PUT /api/articles/:id — protected update
router.put('/:id', protect, upload.single('image'), processImage, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ success: false, message: 'مقاله یافت نشد' });

    const fields = ['title', 'summary', 'body', 'category', 'readTime', 'status'];
    fields.forEach(f => { if (req.body[f] !== undefined) article[f] = req.body[f]; });

    if (req.file) {
      if (article.image) {
        const old = path.join(__dirname, '..', article.image);
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
      article.image = req.file.urlPath;
    }

    await article.save();
    res.json({ success: true, data: article });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

// DELETE /api/articles/:id — protected
router.delete('/:id', protect, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ success: false, message: 'مقاله یافت نشد' });

    if (article.image) {
      const imgPath = path.join(__dirname, '..', article.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await article.deleteOne();
    res.json({ success: true, message: 'مقاله حذف شد' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطای سرور' });
  }
});

module.exports = router;
