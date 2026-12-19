const ResearchPaper = require('../models/ResearchPaper');
const PaperSubmission = require('../models/PaperSubmission');
const Category = require('../models/Category');
const Journal = require('../models/Journal');
const Author = require('../models/Author');
const Blog = require('../models/Blog');
const EditorialMember = require('../models/EditorialMember');
const Announcement = require('../models/Announcement');
const ContactMessage = require('../models/ContactMessage');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const WebsiteSettings = require('../models/WebsiteSettings');
const MediaAsset = require('../models/MediaAsset');
const ActivityLog = require('../models/ActivityLog');
const { cleanRichHtml, cleanPlainText } = require('../utils/sanitize');
const { uploadBuffer, deleteStoredAsset } = require('../services/storageService');
const { logActivity } = require('../services/activityService');

const getOrCreateSettings = async () => {
  let settings = await WebsiteSettings.findOne({ key: 'primary' });
  if (!settings) {
    settings = await WebsiteSettings.create({ key: 'primary' });
  }
  return settings;
};

exports.getPublicHomeBootstrap = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();

    // Increment visitor counter optionally when header/query indicates a page load
    if (req.query.track === '1') {
      await WebsiteSettings.updateOne({ _id: settings._id }, { $inc: { 'analytics.visitorCount': 1 } });
    }

    const [
      totalPublishedPapers,
      totalCategories,
      totalJournals,
      totalAuthorsCount,
      paperCountries,
      authorCountries,
      editorialCountries,
      featuredPapers,
      latestPapers,
      latestBlogs,
      pinnedAnnouncements,
      categories,
      editorialBoard,
      journals,
    ] = await Promise.all([
      ResearchPaper.countDocuments({ status: 'published' }),
      Category.countDocuments({ isActive: true }),
      Journal.countDocuments({ isActive: true }),
      Author.countDocuments(),
      ResearchPaper.distinct('authorCountry', { status: 'published', authorCountry: { $ne: '' } }),
      Author.distinct('country', { country: { $ne: '' } }),
      EditorialMember.distinct('country', { isActive: true, country: { $ne: '' } }),
      ResearchPaper.find({ status: 'published', isFeatured: true })
        .select('-authorEmail')
        .populate('category', 'name slug')
        .populate('journal', 'name abbreviation')
        .sort({ publicationDate: -1 })
        .limit(4)
        .lean(),
      ResearchPaper.find({ status: 'published' })
        .select('-authorEmail')
        .populate('category', 'name slug')
        .populate('journal', 'name abbreviation')
        .sort({ publicationDate: -1 })
        .limit(6)
        .lean(),
      Blog.find({ status: 'published' }).sort({ publishedAt: -1 }).limit(4).lean(),
      Announcement.find({ isPublished: true }).sort({ isPinned: -1, publishedAt: -1 }).limit(3).lean(),
      Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean(),
      EditorialMember.find({ isActive: true })
        .select('name designation qualification institution country profileImageUrl researchInterests')
        .sort({ order: 1, name: 1 })
        .limit(4)
        .lean(),
      Journal.find({ isActive: true })
        .select('name abbreviation slug issn description coverImageUrl researchScope publicationFrequency publishedVolumes publishedIssues')
        .sort({ name: 1 })
        .limit(6)
        .lean(),
    ]);

    const distinctPaperAuthors = await ResearchPaper.distinct('authorName', { status: 'published' });
    const uniqueCountries = new Set([
      ...paperCountries.map((c) => c.trim().toLowerCase()),
      ...authorCountries.map((c) => c.trim().toLowerCase()),
      ...editorialCountries.map((c) => c.trim().toLowerCase()),
    ]);

    const catCounts = await ResearchPaper.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(catCounts.map((c) => [String(c._id), c.count]));

    res.json({
      success: true,
      data: {
        settings,
        stats: {
          publishedPapers: totalPublishedPapers,
          researchers: Math.max(totalAuthorsCount, distinctPaperAuthors.length),
          categories: totalCategories,
          journals: totalJournals,
          countries: settings.analytics?.countriesCountOverride || uniqueCountries.size,
        },
        featuredPapers,
        latestPapers,
        latestBlogs,
        announcements: pinnedAnnouncements,
        editorialBoard,
        journals,
        categories: categories.map((c) => ({
          ...c,
          paperCount: countMap.get(String(c._id)) || 0,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getPublicSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.uploadAboutImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required.' });
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      altText: cleanPlainText(req.body.altText || 'About section image'),
      uploadedBy: req.admin.email,
    });
    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
};

exports.getAdminDashboardAnalytics = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();

    const [
      totalPapers,
      publishedPapers,
      draftPapers,
      totalSubmissions,
      pendingSubmissions,
      underReviewSubmissions,
      revisionSubmissions,
      acceptedSubmissions,
      rejectedSubmissions,
      totalBlogs,
      totalAuthors,
      unreadMessages,
      totalSubscribers,
      papersByCategory,
      recentActivity,
      topPapers,
      recentSubmissions,
      recentPublications,
    ] = await Promise.all([
      ResearchPaper.countDocuments(),
      ResearchPaper.countDocuments({ status: 'published' }),
      ResearchPaper.countDocuments({ status: 'draft' }),
      PaperSubmission.countDocuments(),
      PaperSubmission.countDocuments({ status: 'Pending Review' }),
      PaperSubmission.countDocuments({ status: 'Under Review' }),
      PaperSubmission.countDocuments({ status: 'Revision Required' }),
      PaperSubmission.countDocuments({ status: 'Accepted' }),
      PaperSubmission.countDocuments({ status: 'Rejected' }),
      Blog.countDocuments(),
      Author.countDocuments(),
      ContactMessage.countDocuments({ status: 'unread' }),
      NewsletterSubscriber.countDocuments({ status: 'active' }),
      ResearchPaper.aggregate([
        { $group: { _id: '$categoryName', count: { $sum: 1 }, downloads: { $sum: '$downloadsCount' } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
      ResearchPaper.find({ status: 'published' })
        .select('title slug viewsCount downloadsCount publicationDate')
        .sort({ downloadsCount: -1, viewsCount: -1 })
        .limit(5)
        .lean(),
      PaperSubmission.find()
        .select('submissionId title fullName categoryName status createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      ResearchPaper.find({ status: 'published' })
        .select('title slug authorName categoryName publicationDate downloadsCount')
        .sort({ publicationDate: -1 })
        .limit(5)
        .lean(),
    ]);

    // Monthly submissions & publications over last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [monthlySubs, monthlyPubs] = await Promise.all([
      PaperSubmission.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      ResearchPaper.aggregate([
        { $match: { status: 'published', publicationDate: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$publicationDate' }, month: { $month: '$publicationDate' } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const yr = d.getFullYear();
      const mo = d.getMonth() + 1;
      const subHit = monthlySubs.find((m) => m._id.year === yr && m._id.month === mo);
      const pubHit = monthlyPubs.find((m) => m._id.year === yr && m._id.month === mo);
      monthlyTrend.push({
        month: `${monthNames[mo - 1]} ${String(yr).slice(-2)}`,
        submissions: subHit ? subHit.count : 0,
        published: pubHit ? pubHit.count : 0,
      });
    }

    res.json({
      success: true,
      data: {
        kpis: {
          totalPapers,
          publishedPapers,
          draftPapers,
          totalSubmissions,
          pendingSubmissions,
          underReviewSubmissions,
          revisionSubmissions,
          acceptedSubmissions,
          rejectedSubmissions,
          totalBlogs,
          totalAuthors,
          unreadMessages,
          totalSubscribers,
          visitorCount: settings.analytics?.visitorCount || 0,
        },
        submissionStatusBreakdown: [
          { name: 'Pending Review', value: pendingSubmissions },
          { name: 'Under Review', value: underReviewSubmissions },
          { name: 'Revision Required', value: revisionSubmissions },
          { name: 'Accepted', value: acceptedSubmissions },
          { name: 'Rejected', value: rejectedSubmissions },
        ],
        papersByCategory: papersByCategory.map((item) => ({
          name: item._id || 'Uncategorized',
          papers: item.count,
          downloads: item.downloads,
        })),
        monthlyTrend,
        recentActivity,
        topPapers,
        recentSubmissions,
        recentPublications,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateAdminSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    const body = req.body;

    if (body.organizationName !== undefined) settings.organizationName = cleanPlainText(body.organizationName);
    if (body.shortName !== undefined) settings.shortName = cleanPlainText(body.shortName);
    if (body.tagline !== undefined) settings.tagline = cleanPlainText(body.tagline);
    if (body.description !== undefined) settings.description = cleanPlainText(body.description);
    if (body.email !== undefined) settings.email = cleanPlainText(body.email);
    if (body.phone !== undefined) settings.phone = cleanPlainText(body.phone);
    if (body.address !== undefined) settings.address = cleanPlainText(body.address);

    if (body.socialLinks) {
      const existingSocial = settings.socialLinks?.toObject ? settings.socialLinks.toObject() : (settings.socialLinks || {});
      settings.socialLinks = {
        ...existingSocial,
        twitter: cleanPlainText(body.socialLinks.twitter ?? existingSocial.twitter ?? ''),
        linkedin: cleanPlainText(body.socialLinks.linkedin ?? existingSocial.linkedin ?? ''),
        orcid: cleanPlainText(body.socialLinks.orcid ?? existingSocial.orcid ?? ''),
        googleScholar: cleanPlainText(body.socialLinks.googleScholar ?? existingSocial.googleScholar ?? ''),
      };
    }

    if (body.hero) {
      const existingHero = settings.hero?.toObject ? settings.hero.toObject() : (settings.hero || {});
      settings.hero = {
        ...existingHero,
        heading: cleanPlainText(body.hero.heading ?? existingHero.heading),
        subheading: cleanPlainText(body.hero.subheading ?? existingHero.subheading),
        primaryCtaText: cleanPlainText(body.hero.primaryCtaText ?? existingHero.primaryCtaText),
        secondaryCtaText: cleanPlainText(body.hero.secondaryCtaText ?? existingHero.secondaryCtaText),
      };
    }

    if (body.footer) {
      const existingFooter = settings.footer?.toObject ? settings.footer.toObject() : (settings.footer || {});
      const f = body.footer;
      const cleanLinks = (arr) =>
        Array.isArray(arr)
          ? arr
              .filter((item) => item && (item.label || item.to))
              .map((item) => ({
                label: cleanPlainText(item.label || ''),
                to: cleanPlainText(item.to || '/'),
              }))
          : undefined;

      settings.footer = {
        ...existingFooter,
        description: f.description !== undefined ? cleanPlainText(f.description) : existingFooter.description,
        copyrightText: f.copyrightText !== undefined ? cleanPlainText(f.copyrightText) : existingFooter.copyrightText,
        showSocialLinks: f.showSocialLinks !== undefined ? Boolean(f.showSocialLinks) : existingFooter.showSocialLinks,
        showContactInfo: f.showContactInfo !== undefined ? Boolean(f.showContactInfo) : existingFooter.showContactInfo,
        publicationLinks: cleanLinks(f.publicationLinks) ?? existingFooter.publicationLinks,
        resourceLinks: cleanLinks(f.resourceLinks) ?? existingFooter.resourceLinks,
      };
    }

    if (body.seo) {
      settings.seo = {
        siteTitle: cleanPlainText(body.seo.siteTitle ?? settings.seo.siteTitle),
        metaDescription: cleanPlainText(body.seo.metaDescription ?? settings.seo.metaDescription),
        keywords: cleanPlainText(body.seo.keywords ?? settings.seo.keywords),
        canonicalBaseUrl: cleanPlainText(body.seo.canonicalBaseUrl ?? settings.seo.canonicalBaseUrl),
        ogImageUrl: cleanPlainText(body.seo.ogImageUrl ?? settings.seo.ogImageUrl),
      };
    }

    if (body.analytics) {
      if (body.analytics.countriesCountOverride !== undefined) {
        settings.analytics.countriesCountOverride = Number(body.analytics.countriesCountOverride) || 0;
      }
    }

    if (body.pages) {
      const p = body.pages;
      if (p.aboutUs !== undefined) settings.pages.aboutUs = cleanRichHtml(p.aboutUs);
      if (p.aboutPage) {
        const ap = p.aboutPage;
        const existingAp = settings.pages.aboutPage?.toObject
          ? settings.pages.aboutPage.toObject()
          : (settings.pages.aboutPage || {});
        const cleanPairArr = (arr) =>
          Array.isArray(arr)
            ? arr.map((x) => ({
                title: cleanPlainText(x.title || ''),
                description: cleanPlainText(x.description || ''),
              }))
            : existingAp.coreValues;

        settings.pages.aboutPage = {
          ...existingAp,
          heading: ap.heading !== undefined ? cleanPlainText(ap.heading) : existingAp.heading,
          introduction: ap.introduction !== undefined ? cleanPlainText(ap.introduction) : existingAp.introduction,
          missionTitle: ap.missionTitle !== undefined ? cleanPlainText(ap.missionTitle) : existingAp.missionTitle,
          missionContent: ap.missionContent !== undefined ? cleanRichHtml(ap.missionContent) : existingAp.missionContent,
          missionImageUrl: ap.missionImageUrl !== undefined ? cleanPlainText(ap.missionImageUrl) : existingAp.missionImageUrl,
          missionImagePublicId: ap.missionImagePublicId !== undefined ? cleanPlainText(ap.missionImagePublicId) : existingAp.missionImagePublicId,
          visionTitle: ap.visionTitle !== undefined ? cleanPlainText(ap.visionTitle) : existingAp.visionTitle,
          visionContent: ap.visionContent !== undefined ? cleanRichHtml(ap.visionContent) : existingAp.visionContent,
          coreValues: ap.coreValues !== undefined ? cleanPairArr(ap.coreValues) : existingAp.coreValues,
          focusAreas: ap.focusAreas !== undefined ? cleanPairArr(ap.focusAreas) : existingAp.focusAreas,
          highlights: Array.isArray(ap.highlights)
            ? ap.highlights.map((h) => ({
                label: cleanPlainText(h.label || ''),
                value: cleanPlainText(h.value || ''),
              }))
            : existingAp.highlights,
          sections: Array.isArray(ap.sections)
            ? ap.sections.map((sec, idx) => ({
                title: cleanPlainText(sec.title || ''),
                content: cleanRichHtml(sec.content || ''),
                imageUrl: cleanPlainText(sec.imageUrl || ''),
                imagePublicId: cleanPlainText(sec.imagePublicId || ''),
                order: sec.order !== undefined ? Number(sec.order) : idx,
              }))
            : existingAp.sections,
          showGallery: ap.showGallery !== undefined ? Boolean(ap.showGallery) : existingAp.showGallery,
        };
      }
      if (p.publicationGuidelines !== undefined) settings.pages.publicationGuidelines = cleanRichHtml(p.publicationGuidelines);
      if (p.researchEthics !== undefined) settings.pages.researchEthics = cleanRichHtml(p.researchEthics);
      if (p.peerReviewPolicy !== undefined) settings.pages.peerReviewPolicy = cleanRichHtml(p.peerReviewPolicy);
      if (p.publicationProcess !== undefined) settings.pages.publicationProcess = cleanRichHtml(p.publicationProcess);
      if (p.privacyPolicy !== undefined) settings.pages.privacyPolicy = cleanRichHtml(p.privacyPolicy);
      if (p.termsAndConditions !== undefined) settings.pages.termsAndConditions = cleanRichHtml(p.termsAndConditions);
      if (Array.isArray(p.faqs)) settings.pages.faqs = p.faqs;
    }

    await settings.save();
    await logActivity({
      req,
      action: 'SETTINGS_UPDATED',
      entityType: 'WebsiteSettings',
      entityId: settings._id,
      details: 'Updated website settings / pages / SEO configuration',
    });

    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.uploadAboutImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required.' });
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      altText: cleanPlainText(req.body.altText || 'About section image'),
      uploadedBy: req.admin.email,
    });
    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
};

exports.getMediaLibrary = async (req, res, next) => {
  try {
    const { folder = '', resourceType = '' } = req.query;
    const filter = {};
    if (folder) filter.folder = folder;
    if (resourceType) filter.resourceType = resourceType;
    const assets = await MediaAsset.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ success: true, data: assets });
  } catch (error) {
    next(error);
  }
};

exports.uploadMediaAsset = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
    }
    const { folder = 'gallery', altText = '' } = req.body;
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder,
      resourceType: 'image',
      altText: cleanPlainText(altText),
      uploadedBy: req.admin.email,
    });
    const asset = await MediaAsset.findOne({ publicId: uploaded.publicId }).lean();
    await logActivity({
      req,
      action: 'MEDIA_UPLOADED',
      entityType: 'MediaAsset',
      entityId: asset?._id || uploaded.publicId,
      details: `Uploaded ${req.file.originalname} to research-platform/${folder}`,
    });
    res.status(201).json({ success: true, data: asset || uploaded });
  } catch (error) {
    next(error);
  }
};

exports.deleteMediaAsset = async (req, res, next) => {
  try {
    const asset = await MediaAsset.findByIdAndDelete(req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found.' });
    await deleteStoredAsset({
      url: asset.url,
      publicId: asset.publicId,
      storage: asset.storage,
      resourceType: asset.resourceType,
      cloudinaryResourceType: asset.cloudinaryResourceType,
      force: true,
    });
    await logActivity({
      req,
      action: 'MEDIA_DELETED',
      entityType: 'MediaAsset',
      entityId: asset._id,
      details: `Deleted asset ${asset.originalName}`,
    });
    res.json({ success: true, message: 'Media asset deleted from Cloudinary.' });
  } catch (error) {
    next(error);
  }
};

exports.uploadSiteLogo = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Logo image is required.' });
    const settings = await getOrCreateSettings();
    const oldLogo = { url: settings.logoUrl, publicId: settings.logoPublicId };
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'logo',
      resourceType: 'image',
      uploadedBy: req.admin.email,
    });
    settings.logoUrl = uploaded.url;
    settings.logoPublicId = uploaded.publicId;
    await settings.save();
    if (oldLogo.publicId && oldLogo.publicId !== uploaded.publicId) {
      await deleteStoredAsset({
        url: oldLogo.url,
        publicId: oldLogo.publicId,
        resourceType: 'image',
        excludeModel: 'WebsiteSettings',
        excludeId: settings._id,
      });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.uploadAboutImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required.' });
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      altText: cleanPlainText(req.body.altText || 'About section image'),
      uploadedBy: req.admin.email,
    });
    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
};

exports.deleteSiteLogo = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    if (settings.logoPublicId || settings.logoUrl) {
      await deleteStoredAsset({
        url: settings.logoUrl,
        publicId: settings.logoPublicId,
        resourceType: 'image',
        excludeModel: 'WebsiteSettings',
        excludeId: settings._id,
      });
    }
    settings.logoUrl = '';
    settings.logoPublicId = '';
    await settings.save();
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.uploadAboutImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required.' });
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      altText: cleanPlainText(req.body.altText || 'About section image'),
      uploadedBy: req.admin.email,
    });
    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
};

exports.uploadHeroBanner = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Banner image is required.' });
    const settings = await getOrCreateSettings();
    const oldBanner = {
      url: settings.hero?.bannerImageUrl,
      publicId: settings.hero?.bannerImagePublicId,
    };
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      uploadedBy: req.admin.email,
    });
    settings.hero.bannerImageUrl = uploaded.url;
    settings.hero.bannerImagePublicId = uploaded.publicId;
    await settings.save();
    if (oldBanner.publicId && oldBanner.publicId !== uploaded.publicId) {
      await deleteStoredAsset({
        url: oldBanner.url,
        publicId: oldBanner.publicId,
        resourceType: 'image',
        excludeModel: 'WebsiteSettings',
        excludeId: settings._id,
      });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.uploadAboutImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required.' });
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      altText: cleanPlainText(req.body.altText || 'About section image'),
      uploadedBy: req.admin.email,
    });
    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
};

exports.deleteHeroBanner = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    if (settings.hero?.bannerImagePublicId || settings.hero?.bannerImageUrl) {
      await deleteStoredAsset({
        url: settings.hero.bannerImageUrl,
        publicId: settings.hero.bannerImagePublicId,
        resourceType: 'image',
        excludeModel: 'WebsiteSettings',
        excludeId: settings._id,
      });
    }
    settings.hero.bannerImageUrl = '';
    settings.hero.bannerImagePublicId = '';
    await settings.save();
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.uploadAboutImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required.' });
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      altText: cleanPlainText(req.body.altText || 'About section image'),
      uploadedBy: req.admin.email,
    });
    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
};

exports.addGalleryImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Gallery image is required.' });
    const settings = await getOrCreateSettings();
    const { caption = '', alt = '' } = req.body;
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'gallery',
      resourceType: 'image',
      altText: cleanPlainText(alt || caption),
      uploadedBy: req.admin.email,
    });
    settings.gallery.push({
      url: uploaded.url,
      publicId: uploaded.publicId,
      caption: cleanPlainText(caption),
      alt: cleanPlainText(alt || caption || req.file.originalname),
    });
    await settings.save();
    res.status(201).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.deleteGalleryImage = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    const item = settings.gallery.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Gallery image not found.' });
    const oldItem = { url: item.url, publicId: item.publicId };
    item.deleteOne();
    await settings.save();
    if (oldItem.publicId || oldItem.url) {
      await deleteStoredAsset({
        url: oldItem.url,
        publicId: oldItem.publicId,
        resourceType: 'image',
        excludeModel: 'WebsiteSettings',
        excludeId: settings._id,
      });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.uploadAboutImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Image file is required.' });
    const uploaded = await uploadBuffer({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'homepage',
      resourceType: 'image',
      altText: cleanPlainText(req.body.altText || 'About section image'),
      uploadedBy: req.admin.email,
    });
    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
};
