const crypto = require('crypto');
const mongoose = require('mongoose');
const WebsiteSettings = require('../models/WebsiteSettings');
const ResearchPaper = require('../models/ResearchPaper');
const AiConversationLog = require('../models/AiConversationLog');
const { cleanPlainText } = require('../utils/sanitize');
const { logActivity } = require('../services/activityService');
const {
  SUPPORTED_MODELS,
  AI_TOOLS,
  resolveModel,
  runAiAssistant,
  classifyGeminiError,
} = require('../services/geminiService');

const getOrCreateSettings = async () => {
  let settings = await WebsiteSettings.findOne({ key: 'primary' });
  if (!settings) {
    settings = await WebsiteSettings.create({ key: 'primary' });
  }
  return settings;
};

const hashClientIp = (req) => {
  const raw = req.headers?.['x-forwarded-for'] || req.ip || 'unknown';
  return crypto.createHash('sha256').update(String(raw)).digest('hex').slice(0, 16);
};

const sanitizeAiConfigForPublic = (settings) => {
  const ai = settings?.aiAssistant || {};
  const enabledTools =
    Array.isArray(ai.enabledTools) && ai.enabledTools.length > 0
      ? ai.enabledTools
      : Object.keys(AI_TOOLS);

  return {
    enabled: ai.enabled !== false,
    allowPublicAccess: ai.allowPublicAccess !== false,
    model: resolveModel(ai.model),
    enabledTools,
    welcomeMessage:
      ai.welcomeMessage ||
      'Welcome to the Meridian Press AI Research Assistant. Ask about published papers, summarize manuscripts, generate abstracts or keywords, or format citations.',
    toolsCatalog: Object.values(AI_TOOLS).filter((t) => enabledTools.includes(t.key)),
  };
};

exports.getPublicAiConfig = async (req, res, next) => {
  try {
    const [settings, papers] = await Promise.all([
      getOrCreateSettings(),
      ResearchPaper.find({ status: 'published' })
        .sort({ publicationDate: -1 })
        .limit(60)
        .select('_id title slug authorName categoryName journalName publicationDate doi keywords')
        .lean(),
    ]);

    res.json({
      success: true,
      data: {
        config: sanitizeAiConfigForPublic(settings),
        papers,
        envConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAiSessionHistory = async (req, res, next) => {
  try {
    const sessionId = cleanPlainText(req.params.sessionId || '').slice(0, 80);
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Invalid session ID.' });
    }
    const log = await AiConversationLog.findOne({ sessionId })
      .populate('paper', 'title slug authorName categoryName')
      .lean();

    res.json({
      success: true,
      data: log
        ? {
            sessionId: log.sessionId,
            tool: log.tool,
            paper: log.paper,
            messages: log.messages || [],
          }
        : { sessionId, messages: [] },
    });
  } catch (error) {
    next(error);
  }
};

const executeAiRequest = async ({ req, res, isAdmin = false }) => {
  const settings = await getOrCreateSettings();
  const aiCfg = settings.aiAssistant || {};

  if (!isAdmin && aiCfg.enabled === false) {
    return res.status(403).json({
      success: false,
      code: 'AI_DISABLED',
      message: 'The AI Research Assistant is currently disabled by the site administrator.',
    });
  }
  if (!isAdmin && aiCfg.allowPublicAccess === false) {
    return res.status(403).json({
      success: false,
      code: 'PUBLIC_ACCESS_DISABLED',
      message: 'Public AI access is currently restricted to editorial administrators.',
    });
  }

  const tool = cleanPlainText(req.body.tool || 'chat');
  if (!AI_TOOLS[tool]) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_TOOL',
      message: 'Unsupported AI research tool requested.',
    });
  }

  const enabledTools = Array.isArray(aiCfg.enabledTools) ? aiCfg.enabledTools : Object.keys(AI_TOOLS);
  if (!isAdmin && enabledTools.length > 0 && !enabledTools.includes(tool)) {
    return res.status(403).json({
      success: false,
      code: 'TOOL_DISABLED',
      message: `The "${AI_TOOLS[tool].label}" tool is currently disabled by the administrator.`,
    });
  }

  const rawPrompt = cleanPlainText(req.body.prompt || '').slice(0, 8000);
  const paperId = cleanPlainText(req.body.paperId || '');
  const sessionId =
    cleanPlainText(req.body.sessionId || '').slice(0, 80) ||
    `sess-${crypto.randomBytes(6).toString('hex')}`;

  if (paperId && !mongoose.Types.ObjectId.isValid(paperId)) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_PAPER_ID',
      message: 'Selected research paper ID is invalid.',
    });
  }

  if (tool === 'paper_qa' && !paperId && !rawPrompt) {
    return res.status(400).json({
      success: false,
      code: 'MISSING_INPUT',
      message: 'Please select a research paper or provide your research question.',
    });
  }

  if (!rawPrompt && !(tool === 'summarize' && paperId) && !(tool === 'citation_assistant' && paperId)) {
    return res.status(400).json({
      success: false,
      code: 'EMPTY_PROMPT',
      message: 'Please enter a prompt, research text, or question before submitting.',
    });
  }

  if (!isAdmin) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const cap = Number(aiCfg.dailyPublicRequestCap) || 250;
    const todayAgg = await AiConversationLog.aggregate([
      { $match: { requesterType: 'public', status: 'success', updatedAt: { $gte: startOfDay } } },
      { $group: { _id: null, total: { $sum: { $ifNull: ['$queryCount', 1] } } } },
    ]);
    const todayUsage = todayAgg[0]?.total || 0;
    if (todayUsage >= cap) {
      return res.status(429).json({
        success: false,
        code: 'DAILY_QUOTA_CAP',
        message: 'Daily institutional AI usage limit has been reached. Please try again tomorrow.',
      });
    }
  }

  const ipHash = hashClientIp(req);
  const options = typeof req.body.options === 'object' && req.body.options ? req.body.options : {};
  const history = Array.isArray(req.body.history) ? req.body.history : [];

  try {
    const result = await runAiAssistant({
      tool,
      prompt: rawPrompt || `Please run ${AI_TOOLS[tool].label} for the selected paper.`,
      paperId,
      history,
      options,
      aiSettings: aiCfg,
    });

    const userMsgText = rawPrompt || `[${AI_TOOLS[tool].label}] ${result.paperTitle || 'Selected Manuscript'}`;
    const existingSession = await AiConversationLog.findOne({ sessionId })
      .select('queryCount messages')
      .lean();
    const priorTurnsCount = Math.max(
      existingSession?.queryCount || 0,
      Math.floor((existingSession?.messages?.length || 0) / 2)
    );
    await AiConversationLog.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          sessionId,
          requesterType: isAdmin ? 'admin' : 'public',
          tool,
          paper: paperId || null,
          paperTitle: result.paperTitle || '',
          modelUsed: result.modelUsed,
          promptPreview: userMsgText.slice(0, 240),
          responsePreview: result.reply.slice(0, 300),
          status: 'success',
          errorCode: '',
          ipHash,
          queryCount: priorTurnsCount + 1,
        },
        $push: {
          messages: {
            $each: [
              { role: 'user', content: userMsgText, tool, createdAt: new Date() },
              { role: 'model', content: result.reply, tool, createdAt: new Date() },
            ],
            $slice: -30,
          },
        },
      },
      { upsert: true, new: true }
    );

    return res.json({
      success: true,
      data: {
        sessionId,
        tool,
        reply: result.reply,
        modelUsed: result.modelUsed,
        paperTitle: result.paperTitle,
        paperSlug: result.paperSlug,
      },
    });
  } catch (err) {
    const mapped = classifyGeminiError(err);
    await AiConversationLog.create({
      sessionId,
      requesterType: isAdmin ? 'admin' : 'public',
      tool,
      paper: paperId || null,
      modelUsed: resolveModel(aiCfg.model),
      promptPreview: rawPrompt.slice(0, 240),
      status: mapped.logStatus,
      errorCode: mapped.code,
      ipHash,
    }).catch(() => {});

    return res.status(mapped.statusCode).json({
      success: false,
      code: mapped.code,
      message: mapped.message,
    });
  }
};

exports.handlePublicAiAssist = async (req, res, next) => {
  try {
    return await executeAiRequest({ req, res, isAdmin: false });
  } catch (error) {
    return next(error);
  }
};

exports.handleAdminAiAssist = async (req, res, next) => {
  try {
    return await executeAiRequest({ req, res, isAdmin: true });
  } catch (error) {
    return next(error);
  }
};

exports.getAdminAiSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [totalAgg, todayAgg, quotaErrors, toolBreakdown, recentLogs] = await Promise.all([
      AiConversationLog.aggregate([
        { $group: { _id: null, total: { $sum: { $ifNull: ['$queryCount', 1] } } } },
      ]),
      AiConversationLog.aggregate([
        { $match: { updatedAt: { $gte: startOfDay } } },
        { $group: { _id: null, total: { $sum: { $ifNull: ['$queryCount', 1] } } } },
      ]),
      AiConversationLog.countDocuments({ status: { $in: ['quota_exceeded', 'billing_error'] } }),
      AiConversationLog.aggregate([
        { $group: { _id: '$tool', count: { $sum: { $ifNull: ['$queryCount', 1] } } } },
        { $sort: { count: -1 } },
      ]),
      AiConversationLog.find()
        .sort({ updatedAt: -1 })
        .limit(12)
        .select('sessionId requesterType tool paperTitle modelUsed promptPreview status errorCode queryCount updatedAt')
        .lean(),
    ]);
    const totalCalls = totalAgg[0]?.total || 0;
    const callsToday = todayAgg[0]?.total || 0;

    res.json({
      success: true,
      data: {
        aiAssistant: settings.aiAssistant,
        supportedModels: SUPPORTED_MODELS,
        toolsCatalog: Object.values(AI_TOOLS),
        envConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
        envDefaultModel: resolveModel(process.env.GEMINI_MODEL),
        telemetry: {
          totalCalls,
          callsToday,
          quotaErrors,
          toolBreakdown,
          recentLogs,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateAdminAiSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    const body = req.body || {};
    const existing = settings.aiAssistant?.toObject
      ? settings.aiAssistant.toObject()
      : settings.aiAssistant || {};

    const validToolKeys = new Set(Object.keys(AI_TOOLS));
    const nextTools = Array.isArray(body.enabledTools)
      ? body.enabledTools.filter((k) => validToolKeys.has(k))
      : existing.enabledTools;

    const temperatureNum =
      body.temperature !== undefined ? Math.min(1.5, Math.max(0, Number(body.temperature) || 0.4)) : existing.temperature;
    const maxTokensNum =
      body.maxOutputTokens !== undefined
        ? Math.min(4096, Math.max(200, Number(body.maxOutputTokens) || 1400))
        : existing.maxOutputTokens;
    const dailyCapNum =
      body.dailyPublicRequestCap !== undefined
        ? Math.min(10000, Math.max(1, Number(body.dailyPublicRequestCap) || 250))
        : existing.dailyPublicRequestCap;

    settings.aiAssistant = {
      ...existing,
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : existing.enabled !== false,
      allowPublicAccess:
        body.allowPublicAccess !== undefined ? Boolean(body.allowPublicAccess) : existing.allowPublicAccess !== false,
      model: resolveModel(body.model ?? existing.model),
      temperature: temperatureNum,
      maxOutputTokens: maxTokensNum,
      dailyPublicRequestCap: dailyCapNum,
      enabledTools: nextTools?.length ? nextTools : Object.keys(AI_TOOLS),
      welcomeMessage:
        body.welcomeMessage !== undefined ? cleanPlainText(body.welcomeMessage) : existing.welcomeMessage,
    };

    await settings.save();
    await logActivity({
      req,
      action: 'AI_SETTINGS_UPDATED',
      entityType: 'WebsiteSettings',
      entityId: settings._id,
      details: `Model: ${settings.aiAssistant.model}, Enabled: ${settings.aiAssistant.enabled}`,
    });

    res.json({
      success: true,
      data: settings.aiAssistant,
      message: 'AI Research Assistant settings updated cleanly.',
    });
  } catch (error) {
    next(error);
  }
};
