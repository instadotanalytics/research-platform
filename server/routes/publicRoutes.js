const express = require('express');
const router = express.Router();

const { publicFormLimiter, aiAssistantLimiter } = require('../middleware/rateLimiters');
const { submissionUpload } = require('../middleware/upload');

const settingsCtrl = require('../controllers/settingsController');
const researchCtrl = require('../controllers/researchController');
const submissionCtrl = require('../controllers/submissionController');
const journalCtrl = require('../controllers/journalController');
const blogCtrl = require('../controllers/blogController');
const taxonomyCtrl = require('../controllers/taxonomyController');
const engagementCtrl = require('../controllers/engagementController');
const aiCtrl = require('../controllers/aiController');
const liveChatCtrl = require('../controllers/liveChatController');
const searchCtrl = require('../controllers/searchController');

// Home bootstrap & settings
router.get('/bootstrap', settingsCtrl.getPublicHomeBootstrap);
router.get('/settings', settingsCtrl.getPublicSettings);

// Unified Database Search & Live Autocomplete Suggestions
router.get('/search', searchCtrl.globalSearch);

// Research Papers
router.get('/papers', researchCtrl.getPublicPapers);
router.get('/papers/:slug', researchCtrl.getPublicPaperBySlug);
router.get('/papers/:id/pdf', researchCtrl.streamPublicPaperPdf);
router.post('/papers/:id/download', researchCtrl.recordDownload);

// Public Paper Submissions & Tracking
router.post(
  '/submissions',
  publicFormLimiter,
  submissionUpload.fields([
    { name: 'manuscriptPdf', maxCount: 1 },
    { name: 'supportingDocs', maxCount: 5 },
    { name: 'coverLetter', maxCount: 1 },
  ]),
  submissionCtrl.createPublicSubmission
);
router.post('/submissions/track', publicFormLimiter, submissionCtrl.trackSubmission);

// Journals
router.get('/journals', journalCtrl.getPublicJournals);
router.get('/journals/:slug', journalCtrl.getPublicJournalBySlug);

// Categories, Authors, Editorial Board
router.get('/categories', taxonomyCtrl.getCategories);
router.get('/authors', taxonomyCtrl.getAuthors);
router.get('/editorial-board', taxonomyCtrl.getEditorialBoard);

// Blogs
router.get('/blogs', blogCtrl.getPublicBlogs);
router.get('/blogs/:slug', blogCtrl.getPublicBlogBySlug);

// Announcements & Events
router.get('/announcements', engagementCtrl.getPublicAnnouncements);
router.get('/events', engagementCtrl.getPublicEvents);

// Contact & Newsletter
router.post('/contact', publicFormLimiter, engagementCtrl.submitContactMessage);
router.post('/newsletter', publicFormLimiter, engagementCtrl.subscribeNewsletter);

// Gemini AI Research Assistant (Public Config, History, Rate-Limited Inference)
router.get('/ai/config', aiCtrl.getPublicAiConfig);
router.get('/ai/session/:sessionId', aiCtrl.getAiSessionHistory);
router.post('/ai/assist', aiAssistantLimiter, aiCtrl.handlePublicAiAssist);

// Tawk.to Live Chat Widget Event Logger & Cloud Webhook
router.post('/live-chat/log', liveChatCtrl.logPublicWidgetEvent);
router.post('/live-chat/webhook', liveChatCtrl.handleTawkWebhook);

module.exports = router;
