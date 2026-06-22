const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error('فقط JPG، PNG و WebP مجاز است'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const processImage = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const filename = `article-${Date.now()}.webp`;
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    await sharp(req.file.buffer)
      .resize(800, 450, { fit: 'cover', position: 'attention' })
      .webp({ quality: 85 })
      .toFile(path.join(dir, filename));

    req.file.filename = filename;
    req.file.urlPath = `/uploads/${filename}`;
    next();
  } catch (err) {
    console.error('Image processing error:', err);
    return res.status(500).json({ success: false, message: 'خطا در پردازش تصویر' });
  }
};

module.exports = { upload, processImage };
