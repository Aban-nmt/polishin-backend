const mongoose = require('mongoose');
const slugify = require('slugify');

const articleSchema = new mongoose.Schema({
  title:    { type: String, required: true, trim: true, maxlength: 200 },
  slug:     { type: String, unique: true, index: true },
  summary:  { type: String, required: true, trim: true, maxlength: 500 },
  body:     { type: String, required: true },
  image:    { type: String, default: null },
  category: {
    type: String,
    enum: ['بهداشت کافه', 'تجهیزات', 'نکات حرفه‌ای', 'آموزش'],
    default: 'آموزش'
  },
  readTime: { type: String, default: '۳ دقیقه' },
  status:   { type: String, enum: ['published', 'draft'], default: 'published', index: true },
  views:    { type: Number, default: 0 },
}, { timestamps: true });

articleSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    const base = slugify(this.title, { locale: 'fa', lower: true, strict: true }) || 'article';
    this.slug = `${base}-${Date.now()}`;
  }
  next();
});

articleSchema.index({ status: 1, createdAt: -1 });
articleSchema.index({ category: 1, status: 1 });

module.exports = mongoose.model('Article', articleSchema);
