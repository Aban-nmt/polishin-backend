const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  key:   { type: String, required: true, unique: true, trim: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  group: { type: String, default: 'general' },
  label: { type: String },
}, { timestamps: true });

settingsSchema.index({ key: 1 });
settingsSchema.index({ group: 1 });

module.exports = mongoose.model('Settings', settingsSchema);
