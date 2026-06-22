const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'دسترسی غیرمجاز — توکن یافت نشد' });
  }

  try {
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = await Admin.findById(decoded.id);
    if (!req.admin) {
      return res.status(401).json({ success: false, message: 'ادمین یافت نشد' });
    }
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'توکن منقضی شده' : 'توکن نامعتبر';
    return res.status(401).json({ success: false, message: msg });
  }
};

module.exports = { protect };
