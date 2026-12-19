const mongoose = require('mongoose');

const aiTurnSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'model'], required: true },
    content: { type: String, required: true },
    tool: { type: String, default: 'chat' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const aiConversationLogSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    requesterType: { type: String, enum: ['public', 'admin'], default: 'public', index: true },
    tool: { type: String, required: true, index: true },
    paper: { type: mongoose.Schema.Types.ObjectId, ref: 'ResearchPaper', default: null },
    paperTitle: { type: String, default: '' },
    modelUsed: { type: String, default: 'gemini-4-hydrogen' },
    promptPreview: { type: String, default: '' },
    responsePreview: { type: String, default: '' },
    status: {
      type: String,
      enum: ['success', 'quota_exceeded', 'billing_error', 'disabled', 'error'],
      default: 'success',
      index: true,
    },
    errorCode: { type: String, default: '' },
    ipHash: { type: String, default: '' },
    queryCount: { type: Number, default: 1 },
    messages: { type: [aiTurnSchema], default: [] },
  },
  { timestamps: true }
);

aiConversationLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AiConversationLog', aiConversationLogSchema);
