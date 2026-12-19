const mongoose = require('mongoose');

const liveChatMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      enum: ['visitor', 'agent', 'system'],
      default: 'visitor',
    },
    text: { type: String, required: true, trim: true },
    eventType: { type: String, default: 'message' },
    pageUrl: { type: String, default: '/' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const liveChatSessionSchema = new mongoose.Schema(
  {
    sessionKey: { type: String, required: true, unique: true, index: true },
    tawkChatId: { type: String, default: '' },
    visitorName: { type: String, default: 'Website Visitor', trim: true },
    visitorEmail: { type: String, default: '', trim: true },
    pageUrl: { type: String, default: '/' },
    pageTitle: { type: String, default: '' },
    source: {
      type: String,
      enum: ['widget_event', 'tawk_webhook'],
      default: 'widget_event',
    },
    status: {
      type: String,
      enum: ['active', 'offline_message', 'ended', 'resolved'],
      default: 'active',
      index: true,
    },
    adminNotes: { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now, index: true },
    messages: { type: [liveChatMessageSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LiveChatSession', liveChatSessionSchema);
