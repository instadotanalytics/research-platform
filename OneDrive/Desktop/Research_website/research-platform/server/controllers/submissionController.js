const PaperSubmission = require('../models/PaperSubmission');
const ResearchPaper = require('../models/ResearchPaper');
const Category = require('../models/Category');
const Journal = require('../models/Journal');
const Notification = require('../models/Notification');
const { generateSubmissionCode, generateUniqueSlug } = require('../utils/slug');
const { cleanPlainText, cleanRichHtml } = require('../utils/sanitize');
const path = require('path');
const fs = require('fs');
const { uploadBuffer, deleteStoredAsset, getSignedCloudinaryUrl } = require('../services/storageService');
const {
  sendSubmissionConfirmation,
  sendAdminNewSubmissionAlert,
  sendSubmissionStatusEmail,
  sendPaperPublishedEmail,
} = require('../services/emailService');
const { logActivity } = require('../services/activityService');

const parseJsonSafe = (val, fallback = []) => {
  if (!val) return fallback;
  if (typeof val !== 'string') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

exports.createPublicSubmission = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone = '',
      institution,
      country,
      additionalAuthors,
      title,
      abstract,
      category,
      keywords,
      journalPreference,
      declarations,
    } = req.body;

    if (!fullName || !email || !institution || !country || !title || !abstract || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required author and research fields.',
      });
    }

    const parsedDeclarations = parseJsonSafe(declarations, {});
    if (
      !parsedDeclarations.originality ||
      !parsedDeclarations.copyright ||
      !parsedDeclarations.ethics ||
      !parsedDeclarations.notPublishedElsewhere
    ) {
      return res.status(400).json({
        success: false,
        message: 'All four publication declarations must be accepted before submitting.',
      });
    }

    const manuscriptFile = req.files?.manuscriptPdf?.[0];
    if (!manuscriptFile) {
      return res.status(400).json({
        success: false,
        message: 'Research paper manuscript PDF is required.',
      });
    }

    const catDoc = await Category.findById(category);
    if (!catDoc) {
      return res.status(400).json({ success: false, message: 'Invalid research category.' });
    }

    let journalDoc = null;
    if (journalPreference) {
      journalDoc = await Journal.findById(journalPreference);
    }

    const manuscriptUpload = await uploadBuffer({
      buffer: manuscriptFile.buffer,
      originalName: manuscriptFile.originalname,
      mimeType: manuscriptFile.mimetype,
      folder: 'research-papers',
      resourceType: 'pdf',
      uploadedBy: email,
    });

    const supportingDocs = [];
    if (req.files?.supportingDocs?.length) {
      for (const docFile of req.files.supportingDocs) {
        const isPdf = docFile.mimetype === 'application/pdf';
        const uploaded = await uploadBuffer({
          buffer: docFile.buffer,
          originalName: docFile.originalname,
          mimeType: docFile.mimetype,
          folder: 'research-papers',
          resourceType: isPdf ? 'pdf' : 'document',
          uploadedBy: email,
        });
        supportingDocs.push({
          name: docFile.originalname,
          url: uploaded.url,
          publicId: uploaded.publicId,
        });
      }
    }

    let coverLetterUrl = '';
    let coverLetterPublicId = '';
    if (req.files?.coverLetter?.[0]) {
      const clFile = req.files.coverLetter[0];
      const isPdf = clFile.mimetype === 'application/pdf';
      const uploadedCl = await uploadBuffer({
        buffer: clFile.buffer,
        originalName: clFile.originalname,
        mimeType: clFile.mimetype,
        folder: 'research-papers',
        resourceType: isPdf ? 'pdf' : 'document',
        uploadedBy: email,
      });
      coverLetterUrl = uploadedCl.url;
      coverLetterPublicId = uploadedCl.publicId;
    }

    let submissionId = generateSubmissionCode();
    // Ensure uniqueness
    while (await PaperSubmission.findOne({ submissionId }).select('_id').lean()) {
      submissionId = generateSubmissionCode();
    }

    const parsedKeywords = Array.isArray(keywords)
      ? keywords
      : typeof keywords === 'string'
      ? parseJsonSafe(keywords, keywords.split(',').map((k) => k.trim()).filter(Boolean))
      : [];

    const submission = await PaperSubmission.create({
      submissionId,
      fullName: cleanPlainText(fullName),
      email: cleanPlainText(email).toLowerCase(),
      phone: cleanPlainText(phone),
      institution: cleanPlainText(institution),
      country: cleanPlainText(country),
      additionalAuthors: parseJsonSafe(additionalAuthors, []),
      title: cleanPlainText(title),
      abstract: cleanRichHtml(abstract),
      category: catDoc._id,
      categoryName: catDoc.name,
      keywords: parsedKeywords,
      journalPreference: journalDoc?._id,
      journalPreferenceName: journalDoc?.name || '',
      manuscriptPdfUrl: manuscriptUpload.url,
      manuscriptPdfPublicId: manuscriptUpload.publicId,
      supportingDocs,
      coverLetterUrl,
      coverLetterPublicId,
      declarations: {
        originality: true,
        copyright: true,
        ethics: true,
        notPublishedElsewhere: true,
      },
      status: 'Pending Review',
      statusHistory: [
        {
          status: 'Pending Review',
          note: 'Manuscript submitted via public portal.',
          changedAt: new Date(),
        },
      ],
    });

    await Notification.create({
      title: 'New Manuscript Submission',
      message: `${submission.submissionId}: "${submission.title}" by ${submission.fullName}`,
      type: 'submission',
      link: '/admin/submissions',
      relatedId: submission._id.toString(),
    });

    // Fire emails asynchronously without failing request if SMTP unavailable
    sendSubmissionConfirmation(submission).catch(() => {});
    sendAdminNewSubmissionAlert(submission).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Manuscript submitted successfully.',
      data: {
        submissionId: submission.submissionId,
        status: submission.status,
        title: submission.title,
        email: submission.email,
        createdAt: submission.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.trackSubmission = async (req, res, next) => {
  try {
    const { submissionId, email } = req.body;
    if (!submissionId || !email) {
      return res.status(400).json({
        success: false,
        message: 'Both Submission ID and registered Email are required.',
      });
    }

    const submission = await PaperSubmission.findOne({
      submissionId: submissionId.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
    })
      .select('-privateNotes')
      .populate('category', 'name')
      .populate('journalPreference', 'name abbreviation')
      .populate('publishedPaper', 'title slug doi publicationDate')
      .lean();

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'No matching submission found for this Submission ID and email address.',
      });
    }

    res.json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
};

exports.getAdminSubmissions = async (req, res, next) => {
  try {
    const { status = '', q = '', page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { submissionId: regex },
        { title: regex },
        { fullName: regex },
        { email: regex },
        { institution: regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));

    const [submissions, total] = await Promise.all([
      PaperSubmission.find(filter)
        .populate('category', 'name')
        .populate('journalPreference', 'name abbreviation')
        .populate('publishedPaper', 'title slug status')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      PaperSubmission.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        submissions,
        pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateSubmissionReview = async (req, res, next) => {
  try {
    const { status, privateNotes, authorFeedback, sendEmailNotification = true } = req.body;
    const allowedStatuses = [
      'Pending Review',
      'Under Review',
      'Revision Required',
      'Accepted',
      'Rejected',
    ];

    const submission = await PaperSubmission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    if (submission.status === 'Published') {
      return res.status(400).json({
        success: false,
        message: 'This submission has already been published. Manage it in Research Papers.',
      });
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid review status.' });
    }

    const previousStatus = submission.status;
    if (status) submission.status = status;
    if (privateNotes !== undefined) submission.privateNotes = cleanPlainText(privateNotes);
    if (authorFeedback !== undefined) submission.authorFeedback = cleanPlainText(authorFeedback);
    submission.reviewedBy = req.admin._id;
    submission.reviewedAt = new Date();

    if (status && status !== previousStatus) {
      submission.statusHistory.push({
        status,
        note: authorFeedback ? cleanPlainText(authorFeedback) : `Status updated to ${status}`,
        changedAt: new Date(),
        changedBy: req.admin._id,
      });
    }

    await submission.save();

    if (sendEmailNotification && status && status !== previousStatus) {
      sendSubmissionStatusEmail(submission, status, submission.authorFeedback).catch(() => {});
    }

    await logActivity({
      req,
      action: 'SUBMISSION_REVIEWED',
      entityType: 'PaperSubmission',
      entityId: submission._id,
      details: `${submission.submissionId} updated to ${submission.status}`,
    });

    res.json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
};

exports.publishFromSubmission = async (req, res, next) => {
  try {
    const submission = await PaperSubmission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    if (submission.publishedPaper) {
      return res.status(409).json({
        success: false,
        message: 'A research paper record has already been created from this submission.',
      });
    }

    if (submission.status !== 'Accepted') {
      return res.status(400).json({
        success: false,
        message: 'Submission must be marked Accepted before publishing or saving as draft paper.',
      });
    }

    const {
      action = 'publish', // 'publish' | 'draft'
      title,
      subtitle = '',
      abstract,
      fullDescription = '',
      authorName,
      authorAffiliation,
      authorCountry,
      coAuthors,
      category,
      keywords,
      journal,
      volume = '',
      issue = '',
      pageNumbers = '',
      doi = '',
      issn = '',
      references = [],
      citationInfo = '',
      isFeatured = false,
      showEmailPublicly = false,
    } = req.body;

    const finalTitle = cleanPlainText(title || submission.title);
    const catId = category || submission.category;
    const catDoc = await Category.findById(catId);
    if (!catDoc) {
      return res.status(400).json({ success: false, message: 'Valid category is required.' });
    }

    let journalDoc = null;
    if (journal || submission.journalPreference) {
      journalDoc = await Journal.findById(journal || submission.journalPreference);
    }

    const slug = await generateUniqueSlug(ResearchPaper, finalTitle);
    const isPublishNow = action === 'publish';

    const paper = await ResearchPaper.create({
      title: finalTitle,
      slug,
      subtitle: cleanPlainText(subtitle),
      abstract: cleanRichHtml(abstract || submission.abstract),
      fullDescription: cleanRichHtml(fullDescription),
      authorName: cleanPlainText(authorName || submission.fullName),
      coAuthors: Array.isArray(coAuthors) ? coAuthors : submission.additionalAuthors || [],
      authorAffiliation: cleanPlainText(authorAffiliation || submission.institution),
      authorCountry: cleanPlainText(authorCountry || submission.country),
      authorEmail: submission.email,
      showEmailPublicly: Boolean(showEmailPublicly),
      category: catDoc._id,
      categoryName: catDoc.name,
      keywords: Array.isArray(keywords) ? keywords : submission.keywords || [],
      publicationDate: new Date(),
      journal: journalDoc?._id,
      journalName: journalDoc?.name || '',
      volume: cleanPlainText(volume),
      issue: cleanPlainText(issue),
      pageNumbers: cleanPlainText(pageNumbers),
      doi: cleanPlainText(doi),
      issn: cleanPlainText(issn || journalDoc?.issn || ''),
      pdfUrl: submission.manuscriptPdfUrl,
      pdfPublicId: submission.manuscriptPdfPublicId,
      references: Array.isArray(references) ? references : [],
      citationInfo: cleanPlainText(citationInfo),
      status: isPublishNow ? 'published' : 'draft',
      isFeatured: Boolean(isFeatured),
      sourceSubmission: submission._id,
      createdBy: req.admin._id,
    });

    submission.publishedPaper = paper._id;
    if (isPublishNow) {
      submission.status = 'Published';
      submission.statusHistory.push({
        status: 'Published',
        note: `Published as /research/${paper.slug}`,
        changedAt: new Date(),
        changedBy: req.admin._id,
      });
      sendPaperPublishedEmail({
        email: submission.email,
        authorName: submission.fullName,
        paper,
      }).catch(() => {});
    } else {
      submission.statusHistory.push({
        status: 'Accepted',
        note: `Transferred to Research Paper Drafts (${paper.title})`,
        changedAt: new Date(),
        changedBy: req.admin._id,
      });
    }

    await submission.save();

    await logActivity({
      req,
      action: isPublishNow ? 'SUBMISSION_PUBLISHED' : 'SUBMISSION_SAVED_AS_DRAFT',
      entityType: 'ResearchPaper',
      entityId: paper._id,
      details: `${submission.submissionId} -> ${paper.title} (${paper.status})`,
    });

    res.status(201).json({
      success: true,
      data: { paper, submission },
    });
  } catch (error) {
    next(error);
  }
};

exports.streamSubmissionPdf = async (req, res, next) => {
  try {
    const sub = await PaperSubmission.findById(req.params.id);
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    if (sub.manuscriptPdfUrl && sub.manuscriptPdfUrl.startsWith('/uploads/')) {
      const absPath = path.join(__dirname, '..', sub.manuscriptPdfUrl);
      if (!fs.existsSync(absPath)) {
        return res.status(404).json({ success: false, message: 'PDF file not found.' });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${sub.submissionId}.pdf"`);
      return fs.createReadStream(absPath).pipe(res);
    }

    const targetUrl = sub.manuscriptPdfPublicId
      ? getSignedCloudinaryUrl({
          publicId: sub.manuscriptPdfPublicId,
          url: sub.manuscriptPdfUrl,
          resourceType: 'raw',
          format: 'pdf',
        })
      : sub.manuscriptPdfUrl;

    const upstream = await fetch(targetUrl);
    if (!upstream.ok) {
      return res.status(502).json({ success: false, message: 'Unable to retrieve submission PDF.' });
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${sub.submissionId}.pdf"`);
    return res.send(buf);
  } catch (error) {
    next(error);
  }
};

exports.deleteSubmission = async (req, res, next) => {
  try {
    const sub = await PaperSubmission.findByIdAndDelete(req.params.id);
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }
    if (sub.manuscriptPdfPublicId || sub.manuscriptPdfUrl) {
      await deleteStoredAsset({ url: sub.manuscriptPdfUrl, publicId: sub.manuscriptPdfPublicId, resourceType: 'pdf' });
    }
    if (sub.coverLetterPublicId || sub.coverLetterUrl) {
      await deleteStoredAsset({ url: sub.coverLetterUrl, publicId: sub.coverLetterPublicId, resourceType: 'document' });
    }
    for (const doc of sub.supportingDocs || []) {
      await deleteStoredAsset({ url: doc.url, publicId: doc.publicId, resourceType: 'document' });
    }
    await logActivity({
      req,
      action: 'SUBMISSION_DELETED',
      entityType: 'PaperSubmission',
      entityId: sub._id,
      details: `Deleted submission ${sub.submissionId}`,
    });
    res.json({ success: true, message: 'Submission deleted.' });
  } catch (error) {
    next(error);
  }
};
