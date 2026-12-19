const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const ContactMessage = require('../models/ContactMessage');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const Notification = require('../models/Notification');
const { generateUniqueSlug } = require('../utils/slug');
const { cleanPlainText, cleanRichHtml } = require('../utils/sanitize');
const { sendContactNotification } = require('../services/emailService');
const { uploadBuffer, deleteStoredAsset } = require('../services/storageService');
const { logActivity } = require('../services/activityService');

// ANNOUNCEMENTS
exports.getPublicAnnouncements = async (req, res, next) => {
  try {
    const items = await Announcement.find({ isPublished: true })
      .sort({ isPinned: -1, publishedAt: -1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.getAdminAnnouncements = async (req, res, next) => {
  try {
    const items = await Announcement.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.createAnnouncement = async (req, res, next) => {
  try {
    const {
      title,
      summary,
      content,
      type = 'Notice',
      actionLink = '',
      isPinned = false,
      isPublished = true,
      expiresAt,
      imageUrl: existingImage = '',
    } = req.body;
    if (!title || !summary || !content) {
      return res.status(400).json({ success: false, message: 'Title, summary, and content are required.' });
    }

    let imageUrl = existingImage;
    let imagePublicId = '';
    if (req.file) {
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'announcements',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const slug = await generateUniqueSlug(Announcement, title);
    const item = await Announcement.create({
      title: cleanPlainText(title),
      slug,
      summary: cleanPlainText(summary),
      content: cleanRichHtml(content),
      type,
      actionLink: cleanPlainText(actionLink),
      imageUrl,
      imagePublicId,
      isPinned: isPinned === 'true' || isPinned === true,
      isPublished: isPublished === 'true' || isPublished === true,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
    });
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

exports.updateAnnouncement = async (req, res, next) => {
  try {
    const item = await Announcement.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Announcement not found.' });

    const body = req.body;
    if (body.title && body.title !== item.title) {
      item.title = cleanPlainText(body.title);
      item.slug = await generateUniqueSlug(Announcement, body.title, item._id);
    }
    if (body.summary !== undefined) item.summary = cleanPlainText(body.summary);
    if (body.content !== undefined) item.content = cleanRichHtml(body.content);
    if (body.type !== undefined) item.type = body.type;
    if (body.actionLink !== undefined) item.actionLink = cleanPlainText(body.actionLink);
    if (body.isPinned !== undefined) item.isPinned = body.isPinned === 'true' || body.isPinned === true;
    if (body.isPublished !== undefined) item.isPublished = body.isPublished === 'true' || body.isPublished === true;
    if (body.expiresAt !== undefined) item.expiresAt = body.expiresAt ? new Date(body.expiresAt) : undefined;

    if (body.removeImage === 'true' || body.removeImage === true) {
      if (item.imagePublicId || item.imageUrl) {
        await deleteStoredAsset({
          url: item.imageUrl,
          publicId: item.imagePublicId,
          resourceType: 'image',
          excludeModel: 'Announcement',
          excludeId: item._id,
        });
      }
      item.imageUrl = '';
      item.imagePublicId = '';
    }

    if (req.file) {
      const oldImg = { url: item.imageUrl, publicId: item.imagePublicId };
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'announcements',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      item.imageUrl = uploaded.url;
      item.imagePublicId = uploaded.publicId;
      if (oldImg.publicId && oldImg.publicId !== uploaded.publicId) {
        await deleteStoredAsset({
          url: oldImg.url,
          publicId: oldImg.publicId,
          resourceType: 'image',
          excludeModel: 'Announcement',
          excludeId: item._id,
        });
      }
    }

    await item.save();
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const item = await Announcement.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Announcement not found.' });
    if (item.imagePublicId || item.imageUrl) {
      await deleteStoredAsset({ url: item.imageUrl, publicId: item.imagePublicId, resourceType: 'image' });
    }
    res.json({ success: true, message: 'Announcement deleted.' });
  } catch (error) {
    next(error);
  }
};

// EVENTS
exports.getPublicEvents = async (req, res, next) => {
  try {
    const items = await Event.find({ isPublished: true }).sort({ startDate: 1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.getAdminEvents = async (req, res, next) => {
  try {
    const items = await Event.find().sort({ startDate: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

exports.createEvent = async (req, res, next) => {
  try {
    const {
      title,
      eventType = 'Conference',
      summary,
      description,
      startDate,
      endDate,
      location,
      isVirtual = false,
      registrationUrl = '',
      status = 'Upcoming',
      isPublished = true,
      coverImageUrl: existingCover = '',
    } = req.body;

    if (!title || !summary || !description || !startDate || !location) {
      return res.status(400).json({ success: false, message: 'Required event fields are missing.' });
    }

    let coverImageUrl = existingCover;
    let coverImagePublicId = '';
    if (req.file) {
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'events',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      coverImageUrl = uploaded.url;
      coverImagePublicId = uploaded.publicId;
    }

    const slug = await generateUniqueSlug(Event, title);
    const ev = await Event.create({
      title: cleanPlainText(title),
      slug,
      eventType,
      summary: cleanPlainText(summary),
      description: cleanRichHtml(description),
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      location: cleanPlainText(location),
      isVirtual: isVirtual === 'true' || isVirtual === true,
      registrationUrl: cleanPlainText(registrationUrl),
      coverImageUrl,
      coverImagePublicId,
      status,
      isPublished: isPublished === 'true' || isPublished === true,
    });
    res.status(201).json({ success: true, data: ev });
  } catch (error) {
    next(error);
  }
};

exports.updateEvent = async (req, res, next) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ success: false, message: 'Event not found.' });
    const body = req.body;
    if (body.title && body.title !== ev.title) {
      ev.title = cleanPlainText(body.title);
      ev.slug = await generateUniqueSlug(Event, body.title, ev._id);
    }
    if (body.eventType !== undefined) ev.eventType = body.eventType;
    if (body.summary !== undefined) ev.summary = cleanPlainText(body.summary);
    if (body.description !== undefined) ev.description = cleanRichHtml(body.description);
    if (body.startDate) ev.startDate = new Date(body.startDate);
    if (body.endDate !== undefined) ev.endDate = body.endDate ? new Date(body.endDate) : undefined;
    if (body.location !== undefined) ev.location = cleanPlainText(body.location);
    if (body.isVirtual !== undefined) ev.isVirtual = body.isVirtual === 'true' || body.isVirtual === true;
    if (body.registrationUrl !== undefined) ev.registrationUrl = cleanPlainText(body.registrationUrl);
    if (body.status !== undefined) ev.status = body.status;
    if (body.isPublished !== undefined) ev.isPublished = body.isPublished === 'true' || body.isPublished === true;

    if (body.removeCoverImage === 'true' || body.removeCoverImage === true) {
      if (ev.coverImagePublicId || ev.coverImageUrl) {
        await deleteStoredAsset({
          url: ev.coverImageUrl,
          publicId: ev.coverImagePublicId,
          resourceType: 'image',
          excludeModel: 'Event',
          excludeId: ev._id,
        });
      }
      ev.coverImageUrl = '';
      ev.coverImagePublicId = '';
    }

    if (req.file) {
      const oldImg = { url: ev.coverImageUrl, publicId: ev.coverImagePublicId };
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'events',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      ev.coverImageUrl = uploaded.url;
      ev.coverImagePublicId = uploaded.publicId;
      if (oldImg.publicId && oldImg.publicId !== uploaded.publicId) {
        await deleteStoredAsset({
          url: oldImg.url,
          publicId: oldImg.publicId,
          resourceType: 'image',
          excludeModel: 'Event',
          excludeId: ev._id,
        });
      }
    }

    await ev.save();
    res.json({ success: true, data: ev });
  } catch (error) {
    next(error);
  }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const ev = await Event.findByIdAndDelete(req.params.id);
    if (!ev) return res.status(404).json({ success: false, message: 'Event not found.' });
    if (ev.coverImagePublicId || ev.coverImageUrl) {
      await deleteStoredAsset({ url: ev.coverImageUrl, publicId: ev.coverImagePublicId, resourceType: 'image' });
    }
    res.json({ success: true, message: 'Event deleted.' });
  } catch (error) {
    next(error);
  }
};

// CONTACT MESSAGES
exports.submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All contact form fields are required.' });
    }
    const msg = await ContactMessage.create({
      name: cleanPlainText(name),
      email: cleanPlainText(email).toLowerCase(),
      subject: cleanPlainText(subject),
      message: cleanPlainText(message),
    });

    await Notification.create({
      title: 'New Contact Inquiry',
      message: `${msg.name}: ${msg.subject}`,
      type: 'contact',
      link: '/admin/messages',
      relatedId: msg._id.toString(),
    });

    sendContactNotification(msg).catch(() => {});
    res.status(201).json({ success: true, message: 'Your inquiry has been received by the editorial office.' });
  } catch (error) {
    next(error);
  }
};

exports.getAdminMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

exports.toggleMessageStatus = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
    msg.status = req.body.status || (msg.status === 'unread' ? 'read' : 'unread');
    await msg.save();
    res.json({ success: true, data: msg });
  } catch (error) {
    next(error);
  }
};

exports.deleteMessage = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
    res.json({ success: true, message: 'Message deleted.' });
  } catch (error) {
    next(error);
  }
};

// NEWSLETTER
exports.subscribeNewsletter = async (req, res, next) => {
  try {
    const { email, name = '' } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    let sub = await NewsletterSubscriber.findOne({ email: cleanEmail });
    if (sub) {
      sub.status = 'active';
      if (name) sub.name = cleanPlainText(name);
      await sub.save();
      return res.json({ success: true, message: 'Your newsletter subscription is active.' });
    }

    sub = await NewsletterSubscriber.create({
      email: cleanEmail,
      name: cleanPlainText(name),
    });

    res.status(201).json({ success: true, message: 'Subscribed to Meridian Press scholarly alerts.' });
  } catch (error) {
    next(error);
  }
};

exports.getAdminSubscribers = async (req, res, next) => {
  try {
    const subs = await NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: subs });
  } catch (error) {
    next(error);
  }
};

exports.deleteSubscriber = async (req, res, next) => {
  try {
    await NewsletterSubscriber.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Subscriber removed.' });
  } catch (error) {
    next(error);
  }
};

// NOTIFICATIONS
exports.getAdminNotifications = async (req, res, next) => {
  try {
    const items = await Notification.find().sort({ createdAt: -1 }).limit(30).lean();
    const unreadCount = await Notification.countDocuments({ isRead: false });
    res.json({ success: true, data: { items, unreadCount } });
  } catch (error) {
    next(error);
  }
};

exports.markNotificationsRead = async (req, res, next) => {
  try {
    if (req.params.id && req.params.id !== 'all') {
      await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    } else {
      await Notification.updateMany({ isRead: false }, { isRead: true });
    }
    await logActivity({
      req,
      action: 'NOTIFICATIONS_MARKED_READ',
      entityType: 'Notification',
      entityId: req.params.id || 'all',
    });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
