const express = require('express');
const router = express.Router();

const { protectAdmin } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiters');
const { paperAssetUpload, imageUpload } = require('../middleware/upload');

const authCtrl = require('../controllers/authController');
const researchCtrl = require('../controllers/researchController');
const submissionCtrl = require('../controllers/submissionController');
const journalCtrl = require('../controllers/journalController');
const blogCtrl = require('../controllers/blogController');
const taxonomyCtrl = require('../controllers/taxonomyController');
const engagementCtrl = require('../controllers/engagementController');
const settingsCtrl = require('../controllers/settingsController');
const aiCtrl = require('../controllers/aiController');
const liveChatCtrl = require('../controllers/liveChatController');

// Auth routes (no public registration)
router.post('/auth/login', authLimiter, authCtrl.login);
router.post('/auth/logout', authCtrl.logout);

// All routes below require authenticated Admin
router.use(protectAdmin);

router.get('/auth/me', authCtrl.getMe);
router.put('/auth/profile', authCtrl.updateProfile);
router.put('/auth/password', authCtrl.changePassword);
router.get('/activity-logs', authCtrl.getActivityLogs);

// Dashboard analytics
router.get('/analytics', settingsCtrl.getAdminDashboardAnalytics);

// Notifications
router.get('/notifications', engagementCtrl.getAdminNotifications);
router.put('/notifications/:id/read', engagementCtrl.markNotificationsRead);

// Research Papers CRUD
router.get('/papers', researchCtrl.getAdminPapers);
router.get('/papers/:id/pdf', researchCtrl.streamAdminPaperPdf);
router.get('/papers/:id', researchCtrl.getAdminPaperById);
router.post(
  '/papers',
  paperAssetUpload.fields([
    { name: 'pdf', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
  ]),
  researchCtrl.createPaper
);
router.put(
  '/papers/:id',
  paperAssetUpload.fields([
    { name: 'pdf', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
  ]),
  researchCtrl.updatePaper
);
router.patch('/papers/:id/status', researchCtrl.updatePaperStatus);
router.delete('/papers/:id', researchCtrl.deletePaper);

// Submissions workflow
router.get('/submissions', submissionCtrl.getAdminSubmissions);
router.get('/submissions/:id/pdf', submissionCtrl.streamSubmissionPdf);
router.put('/submissions/:id/review', submissionCtrl.updateSubmissionReview);
router.post('/submissions/:id/publish', submissionCtrl.publishFromSubmission);
router.delete('/submissions/:id', submissionCtrl.deleteSubmission);

// Categories
router.get('/categories', taxonomyCtrl.getCategories);
router.post('/categories', imageUpload.single('image'), taxonomyCtrl.createCategory);
router.put('/categories/:id', imageUpload.single('image'), taxonomyCtrl.updateCategory);
router.delete('/categories/:id', taxonomyCtrl.deleteCategory);

// Authors
router.get('/authors', taxonomyCtrl.getAuthors);
router.post('/authors', imageUpload.single('avatar'), taxonomyCtrl.createAuthor);
router.put('/authors/:id', imageUpload.single('avatar'), taxonomyCtrl.updateAuthor);
router.delete('/authors/:id', taxonomyCtrl.deleteAuthor);

// Journals
router.get('/journals', journalCtrl.getAdminJournals);
router.post('/journals', imageUpload.single('coverImage'), journalCtrl.createJournal);
router.put('/journals/:id', imageUpload.single('coverImage'), journalCtrl.updateJournal);
router.delete('/journals/:id', journalCtrl.deleteJournal);

// Editorial Board
router.get('/editorial-board', taxonomyCtrl.getEditorialBoard);
router.post('/editorial-board', imageUpload.single('profileImage'), taxonomyCtrl.createEditorialMember);
router.put('/editorial-board/:id', imageUpload.single('profileImage'), taxonomyCtrl.updateEditorialMember);
router.delete('/editorial-board/:id', taxonomyCtrl.deleteEditorialMember);

// Blogs
router.get('/blogs', blogCtrl.getAdminBlogs);
router.post('/blogs', imageUpload.single('featuredImage'), blogCtrl.createBlog);
router.put('/blogs/:id', imageUpload.single('featuredImage'), blogCtrl.updateBlog);
router.delete('/blogs/:id', blogCtrl.deleteBlog);

// Announcements
router.get('/announcements', engagementCtrl.getAdminAnnouncements);
router.post('/announcements', imageUpload.single('image'), engagementCtrl.createAnnouncement);
router.put('/announcements/:id', imageUpload.single('image'), engagementCtrl.updateAnnouncement);
router.delete('/announcements/:id', engagementCtrl.deleteAnnouncement);

// Events
router.get('/events', engagementCtrl.getAdminEvents);
router.post('/events', imageUpload.single('coverImage'), engagementCtrl.createEvent);
router.put('/events/:id', imageUpload.single('coverImage'), engagementCtrl.updateEvent);
router.delete('/events/:id', engagementCtrl.deleteEvent);

// Contact Messages
router.get('/messages', engagementCtrl.getAdminMessages);
router.patch('/messages/:id/status', engagementCtrl.toggleMessageStatus);
router.delete('/messages/:id', engagementCtrl.deleteMessage);

// Newsletter Subscribers
router.get('/subscribers', engagementCtrl.getAdminSubscribers);
router.delete('/subscribers/:id', engagementCtrl.deleteSubscriber);

// Settings, Website Pages, SEO, Media Library
router.get('/settings', settingsCtrl.getPublicSettings);
router.put('/settings', settingsCtrl.updateAdminSettings);
router.post('/settings/logo', imageUpload.single('logo'), settingsCtrl.uploadSiteLogo);
router.delete('/settings/logo', settingsCtrl.deleteSiteLogo);
router.post('/settings/banner', imageUpload.single('banner'), settingsCtrl.uploadHeroBanner);
router.delete('/settings/banner', settingsCtrl.deleteHeroBanner);
router.post('/settings/gallery', imageUpload.single('image'), settingsCtrl.addGalleryImage);
router.delete('/settings/gallery/:itemId', settingsCtrl.deleteGalleryImage);
router.post('/settings/about-image', imageUpload.single('image'), settingsCtrl.uploadAboutImage);

router.get('/media', settingsCtrl.getMediaLibrary);
router.post('/media', imageUpload.single('file'), settingsCtrl.uploadMediaAsset);
router.delete('/media/:id', settingsCtrl.deleteMediaAsset);

// Admin Gemini AI Settings & Console Assistant
router.get('/ai/settings', aiCtrl.getAdminAiSettings);
router.put('/ai/settings', aiCtrl.updateAdminAiSettings);
router.post('/ai/assist', aiCtrl.handleAdminAiAssist);

// Admin Tawk.to Live Chat Inbox & Settings
router.get('/live-chat', liveChatCtrl.getAdminLiveChatOverview);
router.put('/live-chat/settings', liveChatCtrl.updateAdminLiveChatSettings);
router.put('/live-chat/sessions/:id', liveChatCtrl.updateAdminChatSession);
router.delete('/live-chat/sessions/:id', liveChatCtrl.deleteAdminChatSession);

module.exports = router;
