const crypto = require('crypto');
const mongoose = require('mongoose');
const WebsiteSettings = require('../models/WebsiteSettings');
const LiveChatSession = require('../models/LiveChatSession');
const { cleanPlainText } = require('../utils/sanitize');
const { logActivity } = require('../services/activityService');

const DEFAULT_PROPERTY_ID = '6b25ec2111239f43c6c73c95';
const DEFAULT_WIDGET_ID = '1ka624pcp';

const getOrCreateSettings = async (includeSecret = false) => {
  let query = WebsiteSettings.findOne({ key: 'primary' });
  if (includeSecret) {
    query = query.select('+liveChat.webhookSecret');
  }
  let settings = await query;
  if (!settings) {
    settings = await WebsiteSettings.create({ key: 'primary' });
  }
  return settings;
};

const safeIdSegment = (val, fallback) => {
  const cleaned = cleanPlainText(val || '').replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned || fallback;
};

exports.logPublicWidgetEvent = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings(false);
    const liveCfg = settings.liveChat || {};

    if (liveCfg.enabled === false) {
      return res.json({ success: true, skipped: true, reason: 'Widget disabled' });
    }
    if (liveCfg.saveChatsToDb === false) {
      return res.json({ success: true, skipped: true, reason: 'Chat archiving disabled' });
    }

    const body = req.body || {};
    const sessionKey = cleanPlainText(body.sessionKey || '').slice(0, 100);
    if (!sessionKey) {
      return res.status(400).json({ success: false, message: 'sessionKey is required.' });
    }

    const eventType = cleanPlainText(body.eventType || 'message').slice(0, 60);
    const senderRaw = cleanPlainText(body.sender || 'visitor').toLowerCase();
    const sender = ['visitor', 'agent', 'system'].includes(senderRaw) ? senderRaw : 'visitor';
    const messageText = cleanPlainText(body.message || '').slice(0, 4000);
    const visitorName = cleanPlainText(body.visitorName || '').slice(0, 120);
    const visitorEmail = cleanPlainText(body.visitorEmail || '').slice(0, 160);
    const pageUrl = cleanPlainText(body.pageUrl || '/').slice(0, 300);
    const pageTitle = cleanPlainText(body.pageTitle || '').slice(0, 200);
    const tawkChatId = cleanPlainText(body.tawkChatId || '').slice(0, 120);

    const setFields = {
      source: 'widget_event',
      lastMessageAt: new Date(),
    };
    if (pageUrl) setFields.pageUrl = pageUrl;
    if (pageTitle) setFields.pageTitle = pageTitle;
    if (tawkChatId) setFields.tawkChatId = tawkChatId;
    if (visitorName) setFields.visitorName = visitorName;
    if (visitorEmail) setFields.visitorEmail = visitorEmail;

    if (eventType === 'chat_ended') setFields.status = 'ended';
    else if (eventType === 'offline_submit') setFields.status = 'offline_message';
    else if (eventType === 'chat_started' || sender === 'visitor' || sender === 'agent') {
      setFields.status = 'active';
    }

    const updateDoc = { $set: setFields };
    if (messageText) {
      updateDoc.$push = {
        messages: {
          $each: [
            {
              sender,
              text: messageText,
              eventType,
              pageUrl: pageUrl || '/',
              createdAt: new Date(),
            },
          ],
          $slice: -200,
        },
      };
    } else if (eventType === 'chat_started' || eventType === 'chat_ended') {
      const existing = await LiveChatSession.findOne({ sessionKey }).select('_id').lean();
      if (!existing && eventType === 'chat_ended') {
        return res.json({ success: true, skipped: true });
      }
    }

    const session = await LiveChatSession.findOneAndUpdate({ sessionKey }, updateDoc, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });

    return res.status(200).json({
      success: true,
      data: { id: session._id, sessionKey: session.sessionKey, status: session.status },
    });
  } catch (error) {
    return next(error);
  }
};

exports.handleTawkWebhook = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings(true);
    const secret = (settings.liveChat?.webhookSecret || process.env.TAWK_WEBHOOK_SECRET || '').trim();
    const signature = req.headers['x-tawk-signature'];

    if (secret) {
      if (!signature) {
        return res.status(401).json({ success: false, message: 'Missing Tawk webhook signature.' });
      }
      const rawPayload = JSON.stringify(req.body || {});
      const expected = crypto.createHmac('sha1', secret).update(rawPayload).digest('hex');
      if (signature !== expected) {
        return res.status(401).json({ success: false, message: 'Invalid Tawk webhook signature.' });
      }
    }

    const payload = req.body || {};
    const event = cleanPlainText(payload.event || 'webhook');
    const chatId = cleanPlainText(payload.chatId || payload.ticket?.id || '').slice(0, 120);
    const visitor = payload.visitor || payload.requester || {};
    const sessionKey = chatId ? `tawk-chat-${chatId}` : `tawk-webhook-${Date.now()}`;

    const extractedMessages = Array.isArray(payload.messages)
      ? payload.messages
          .map((m) => ({
            sender: m?.sender?.t === 'a' || m?.sender?.type === 'agent' ? 'agent' : m?.sender?.t === 's' ? 'system' : 'visitor',
            text: cleanPlainText(m?.msg || m?.text || '').slice(0, 4000),
            eventType: event,
            pageUrl: '/',
            createdAt: m?.time ? new Date(m.time) : new Date(),
          }))
          .filter((m) => m.text)
      : payload.message?.text
      ? [
          {
            sender: 'visitor',
            text: cleanPlainText(payload.message.text).slice(0, 4000),
            eventType: event,
            pageUrl: '/',
            createdAt: new Date(),
          },
        ]
      : [];

    const setFields = {
      tawkChatId: chatId,
      visitorName: cleanPlainText(visitor.name || 'Website Visitor').slice(0, 120) || 'Website Visitor',
      visitorEmail: cleanPlainText(visitor.email || '').slice(0, 160),
      source: 'tawk_webhook',
      status: event === 'chat:end' ? 'ended' : event === 'ticket:create' ? 'offline_message' : 'active',
      lastMessageAt: new Date(),
    };

    const updateDoc = { $set: setFields };
    if (extractedMessages.length > 0) {
      updateDoc.$push = {
        messages: { $each: extractedMessages, $slice: -200 },
      };
    }

    await LiveChatSession.findOneAndUpdate({ sessionKey }, updateDoc, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });

    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
};

exports.getAdminLiveChatOverview = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings(true);
    const search = cleanPlainText(req.query.q || '').trim();
    const statusFilter = cleanPlainText(req.query.status || '').trim();

    const filter = {};
    if (statusFilter && ['active', 'offline_message', 'ended', 'resolved'].includes(statusFilter)) {
      filter.status = statusFilter;
    }
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { visitorName: rx },
        { visitorEmail: rx },
        { pageUrl: rx },
        { sessionKey: rx },
        { 'messages.text': rx },
      ];
    }

    const [sessions, totalSessions, activeSessions, offlineMessages, resolvedSessions, msgCountAgg] =
      await Promise.all([
        LiveChatSession.find(filter).sort({ lastMessageAt: -1, updatedAt: -1 }).limit(100).lean(),
        LiveChatSession.countDocuments(),
        LiveChatSession.countDocuments({ status: 'active' }),
        LiveChatSession.countDocuments({ status: 'offline_message' }),
        LiveChatSession.countDocuments({ status: 'resolved' }),
        LiveChatSession.aggregate([
          { $project: { count: { $size: { $ifNull: ['$messages', []] } } } },
          { $group: { _id: null, total: { $sum: '$count' } } },
        ]),
      ]);

    const liveChatObj = settings.liveChat?.toObject
      ? settings.liveChat.toObject()
      : settings.liveChat || {};
    const hasWebhookSecret = Boolean(liveChatObj.webhookSecret);
    delete liveChatObj.webhookSecret;

    res.json({
      success: true,
      data: {
        settings: {
          enabled: liveChatObj.enabled !== false,
          showOnAdminPages: Boolean(liveChatObj.showOnAdminPages),
          saveChatsToDb: liveChatObj.saveChatsToDb !== false,
          propertyId: liveChatObj.propertyId || DEFAULT_PROPERTY_ID,
          widgetId: liveChatObj.widgetId || DEFAULT_WIDGET_ID,
          widgetTitle: liveChatObj.widgetTitle || 'Meridian Press Editorial Support',
          hasWebhookSecret,
        },
        stats: {
          totalSessions,
          activeSessions,
          offlineMessages,
          resolvedSessions,
          totalMessages: msgCountAgg[0]?.total || 0,
        },
        sessions,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateAdminLiveChatSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings(true);
    const body = req.body || {};
    const existing = settings.liveChat?.toObject
      ? settings.liveChat.toObject()
      : settings.liveChat || {};

    const nextPropertyId =
      body.propertyId !== undefined
        ? safeIdSegment(body.propertyId, DEFAULT_PROPERTY_ID)
        : existing.propertyId || DEFAULT_PROPERTY_ID;
    const nextWidgetId =
      body.widgetId !== undefined
        ? safeIdSegment(body.widgetId, DEFAULT_WIDGET_ID)
        : existing.widgetId || DEFAULT_WIDGET_ID;

    let nextSecret = existing.webhookSecret || '';
    if (body.clearWebhookSecret === true) {
      nextSecret = '';
    } else if (typeof body.webhookSecret === 'string' && body.webhookSecret.trim()) {
      nextSecret = body.webhookSecret.trim().slice(0, 200);
    }

    settings.liveChat = {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : existing.enabled !== false,
      showOnAdminPages:
        body.showOnAdminPages !== undefined
          ? Boolean(body.showOnAdminPages)
          : Boolean(existing.showOnAdminPages),
      saveChatsToDb:
        body.saveChatsToDb !== undefined ? Boolean(body.saveChatsToDb) : existing.saveChatsToDb !== false,
      propertyId: nextPropertyId,
      widgetId: nextWidgetId,
      widgetTitle:
        body.widgetTitle !== undefined
          ? cleanPlainText(body.widgetTitle).slice(0, 120)
          : existing.widgetTitle || 'Meridian Press Editorial Support',
      webhookSecret: nextSecret,
    };

    await settings.save();
    await logActivity({
      req,
      action: 'LIVE_CHAT_SETTINGS_UPDATED',
      entityType: 'WebsiteSettings',
      entityId: settings._id,
      details: `Public Enabled: ${settings.liveChat.enabled}, Show in Admin: ${settings.liveChat.showOnAdminPages}, Save Chats: ${settings.liveChat.saveChatsToDb}`,
    });

    res.json({
      success: true,
      data: {
        enabled: settings.liveChat.enabled,
        showOnAdminPages: settings.liveChat.showOnAdminPages,
        saveChatsToDb: settings.liveChat.saveChatsToDb,
        propertyId: settings.liveChat.propertyId,
        widgetId: settings.liveChat.widgetId,
        widgetTitle: settings.liveChat.widgetTitle,
        hasWebhookSecret: Boolean(settings.liveChat.webhookSecret),
      },
      message: 'Tawk.to Live Chat settings updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

exports.updateAdminChatSession = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid chat session ID.' });
    }
    const session = await LiveChatSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Chat session not found.' });
    }

    const { status, adminNotes, visitorName, visitorEmail } = req.body || {};
    if (status && ['active', 'offline_message', 'ended', 'resolved'].includes(status)) {
      session.status = status;
    }
    if (adminNotes !== undefined) {
      session.adminNotes = cleanPlainText(adminNotes).slice(0, 2000);
    }
    if (visitorName !== undefined && cleanPlainText(visitorName)) {
      session.visitorName = cleanPlainText(visitorName).slice(0, 120);
    }
    if (visitorEmail !== undefined) {
      session.visitorEmail = cleanPlainText(visitorEmail).slice(0, 160);
    }

    await session.save();
    await logActivity({
      req,
      action: 'LIVE_CHAT_SESSION_UPDATED',
      entityType: 'LiveChatSession',
      entityId: session._id,
      details: `Session ${session.sessionKey} marked ${session.status}`,
    });

    res.json({ success: true, data: session, message: 'Chat session updated cleanly.' });
  } catch (error) {
    next(error);
  }
};

exports.deleteAdminChatSession = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid chat session ID.' });
    }
    const deleted = await LiveChatSession.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Chat session not found.' });
    }
    await logActivity({
      req,
      action: 'LIVE_CHAT_SESSION_DELETED',
      entityType: 'LiveChatSession',
      entityId: req.params.id,
      details: `Deleted live chat session ${deleted.sessionKey}`,
    });
    res.json({ success: true, message: 'Chat session deleted cleanly.' });
  } catch (error) {
    next(error);
  }
};
