const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['submission', 'contact', 'system', 'newsletter'],
      default: 'system',
    },
    link: { type: String, default: '/admin/dashboard' },
    isRead: { type: Boolean, default: false },
    relatedId: { type: String, default: '' },
  },
  { timestamps: true }
);

notificationSchema.index({ isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
