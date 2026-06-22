const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  phone:     { type: String, required: true, trim: true },
  business:  { type: String, trim: true, default: '' },
  message:   { type: String, trim: true, default: '' },
  isRead:    { type: Boolean, default: false, index: true },
  ip:        { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
