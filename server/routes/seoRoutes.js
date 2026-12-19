const express = require('express');
const router = express.Router();
const seoCtrl = require('../controllers/seoController');

router.get('/sitemap.xml', seoCtrl.getSitemapXml);
router.get('/robots.txt', seoCtrl.getRobotsTxt);

module.exports = router;
