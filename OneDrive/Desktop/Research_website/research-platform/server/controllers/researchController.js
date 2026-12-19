const ResearchPaper = require('../models/ResearchPaper');
const Category = require('../models/Category');
const Journal = require('../models/Journal');
const { generateUniqueSlug } = require('../utils/slug');
const { cleanRichHtml, cleanPlainText } = require('../utils/sanitize');
const { uploadBuffer, deleteStoredAsset, getSignedCloudinaryUrl } = require('../services/storageService');
const path = require('path');
const fs = require('fs');
const { logActivity } = require('../services/activityService');

const parseJsonArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const syncScheduledPapers = async () => {
  const now = new Date();
  await ResearchPaper.updateMany(
    { status: 'scheduled', scheduledPublishDate: { $lte: now } },
    { $set: { status: 'published', publicationDate: now } }
  );
};

exports.getPublicPapers = async (req, res, next) => {
  try {
    await syncScheduledPapers();
    const {
      q = '',
      category = '',
      year = '',
      journal = '',
      featured = '',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { status: 'published' };

    if (category) {
      const catDoc = await Category.findOne({
        $or: [{ slug: category }, { name: new RegExp(`^${category}$`, 'i') }],
      }).lean();
      if (catDoc) {
        filter.category = catDoc._id;
      } else if (/^[0-9a-fA-F]{24}$/.test(category)) {
        filter.category = category;
      }
    }

    if (journal) {
      const journalDoc = await Journal.findOne({
        $or: [{ slug: journal }, { abbreviation: new RegExp(`^${journal}$`, 'i') }],
      }).lean();
      if (journalDoc) {
        filter.journal = journalDoc._id;
      } else if (/^[0-9a-fA-F]{24}$/.test(journal)) {
        filter.journal = journal;
      }
    }

    if (year) {
      const yr = Number(year);
      if (!Number.isNaN(yr)) {
        filter.publicationDate = {
          $gte: new Date(`${yr}-01-01T00:00:00.000Z`),
          $lte: new Date(`${yr}-12-31T23:59:59.999Z`),
        };
      }
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (q.trim()) {
      const tokens = q.trim().split(/\s+/).filter(Boolean).slice(0, 6);
      filter.$and = tokens.map((tok) => {
        const regex = new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        return {
          $or: [
            { title: regex },
            { subtitle: regex },
            { abstract: regex },
            { authorName: regex },
            { authorAffiliation: regex },
            { 'coAuthors.name': regex },
            { categoryName: regex },
            { journalName: regex },
            { keywords: regex },
            { doi: regex },
          ],
        };
      });
    }

    let sortSpec = { publicationDate: -1, createdAt: -1 };
    if (sort === 'alphabetical') sortSpec = { title: 1 };
    if (sort === 'oldest') sortSpec = { publicationDate: 1 };
    if (sort === 'popular') sortSpec = { downloadsCount: -1, viewsCount: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [papers, total, yearsRaw] = await Promise.all([
      ResearchPaper.find(filter)
        .select('-authorEmail')
        .populate('category', 'name slug')
        .populate('journal', 'name slug abbreviation issn')
        .sort(sortSpec)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      ResearchPaper.countDocuments(filter),
      ResearchPaper.aggregate([
        { $match: { status: 'published' } },
        { $project: { year: { $year: '$publicationDate' } } },
        { $group: { _id: '$year' } },
        { $sort: { _id: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        papers,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
        availableYears: yearsRaw.map((y) => y._id).filter(Boolean),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getPublicPaperBySlug = async (req, res, next) => {
  try {
    await syncScheduledPapers();
    const paper = await ResearchPaper.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { viewsCount: 1 } },
      { new: true }
    )
      .populate('category', 'name slug')
      .populate('journal', 'name slug abbreviation issn')
      .lean();

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: 'Research paper not found or not currently published.',
      });
    }

    if (!paper.showEmailPublicly) {
      delete paper.authorEmail;
    }

    const related = await ResearchPaper.find({
      _id: { $ne: paper._id },
      status: 'published',
      $or: [
        { category: paper.category?._id || paper.category },
        { keywords: { $in: paper.keywords || [] } },
      ],
    })
      .select('title slug authorName categoryName publicationDate doi abstract pdfUrl')
      .sort({ publicationDate: -1 })
      .limit(4)
      .lean();

    res.json({
      success: true,
      data: { paper, related },
    });
  } catch (error) {
    next(error);
  }
};

const servePaperPdf = async (paper, { isDownload, res }) => {
  if (isDownload) {
    await ResearchPaper.updateOne({ _id: paper._id }, { $inc: { downloadsCount: 1 } });
  }

  if (paper.pdfUrl && paper.pdfUrl.startsWith('/uploads/')) {
    const absPath = path.join(__dirname, '..', paper.pdfUrl);
    if (!fs.existsSync(absPath)) {
      return res.status(404).json({ success: false, message: 'PDF file not found.' });
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename="${paper.slug}.pdf"`
    );
    return fs.createReadStream(absPath).pipe(res);
  }

  const targetUrl = paper.pdfPublicId
    ? getSignedCloudinaryUrl({
        publicId: paper.pdfPublicId,
        url: paper.pdfUrl,
        resourceType: 'raw',
        format: 'pdf',
        attachment: false,
      })
    : paper.pdfUrl;

  const upstream = await fetch(targetUrl);
  if (!upstream.ok) {
    return res.status(502).json({ success: false, message: 'Unable to retrieve PDF from storage.' });
  }
  const buf = Buffer.from(await upstream.arrayBuffer());
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename="${paper.slug}.pdf"`
  );
  return res.send(buf);
};

exports.streamPublicPaperPdf = async (req, res, next) => {
  try {
    const paper = await ResearchPaper.findOne({ _id: req.params.id, status: 'published' });
    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }
    return await servePaperPdf(paper, { isDownload: req.query.download === '1', res });
  } catch (error) {
    next(error);
  }
};

exports.streamAdminPaperPdf = async (req, res, next) => {
  try {
    const paper = await ResearchPaper.findById(req.params.id);
    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }
    return await servePaperPdf(paper, { isDownload: req.query.download === '1', res });
  } catch (error) {
    next(error);
  }
};

exports.recordDownload = async (req, res, next) => {
  try {
    const paper = await ResearchPaper.findOneAndUpdate(
      { _id: req.params.id, status: 'published' },
      { $inc: { downloadsCount: 1 } },
      { new: true }
    ).select('downloadsCount pdfUrl title');

    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }
    res.json({
      success: true,
      data: { downloadsCount: paper.downloadsCount, pdfUrl: paper.pdfUrl },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAdminPapers = async (req, res, next) => {
  try {
    await syncScheduledPapers();
    const { status = '', q = '', category = '', page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { authorName: regex }, { doi: regex }, { keywords: regex }];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));

    const [papers, total] = await Promise.all([
      ResearchPaper.find(filter)
        .populate('category', 'name slug')
        .populate('journal', 'name abbreviation')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      ResearchPaper.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        papers,
        pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAdminPaperById = async (req, res, next) => {
  try {
    const paper = await ResearchPaper.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('journal', 'name abbreviation issn')
      .lean();
    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }
    res.json({ success: true, data: paper });
  } catch (error) {
    next(error);
  }
};

exports.createPaper = async (req, res, next) => {
  try {
    const {
      title,
      subtitle,
      abstract,
      fullDescription,
      authorName,
      coAuthors,
      authorAffiliation,
      authorCountry,
      authorEmail,
      showEmailPublicly,
      category,
      keywords,
      publicationDate,
      scheduledPublishDate,
      journal,
      volume,
      issue,
      pageNumbers,
      doi,
      issn,
      references,
      citationInfo,
      status = 'draft',
      isFeatured,
      pdfUrl: existingPdfUrl,
      coverImageUrl: existingCoverUrl,
      metaTitle,
      metaDescription,
    } = req.body;

    if (!title || !abstract || !authorName || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, abstract, primary author, and category are required.',
      });
    }

    const catDoc = await Category.findById(category);
    if (!catDoc) {
      return res.status(400).json({ success: false, message: 'Selected category does not exist.' });
    }

    let journalDoc = null;
    if (journal) {
      journalDoc = await Journal.findById(journal);
    }

    let pdfUrl = existingPdfUrl || '';
    let pdfPublicId = '';
    if (req.files?.pdf?.[0]) {
      const file = req.files.pdf[0];
      const uploaded = await uploadBuffer({
        buffer: file.buffer,
        originalName: file.originalname,
        mimeType: file.mimetype,
        folder: 'research-papers',
        resourceType: 'pdf',
        uploadedBy: req.admin.email,
      });
      pdfUrl = uploaded.url;
      pdfPublicId = uploaded.publicId;
    }

    if (!pdfUrl) {
      return res.status(400).json({
        success: false,
        message: 'A research paper PDF file is required.',
      });
    }

    let coverImageUrl = existingCoverUrl || '';
    let coverImagePublicId = '';
    if (req.files?.coverImage?.[0]) {
      const img = req.files.coverImage[0];
      const uploadedImg = await uploadBuffer({
        buffer: img.buffer,
        originalName: img.originalname,
        mimeType: img.mimetype,
        folder: 'research-papers',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      coverImageUrl = uploadedImg.url;
      coverImagePublicId = uploadedImg.publicId;
    }

    const slug = await generateUniqueSlug(ResearchPaper, title);

    const paper = await ResearchPaper.create({
      title: cleanPlainText(title),
      slug,
      subtitle: cleanPlainText(subtitle || ''),
      abstract: cleanRichHtml(abstract),
      fullDescription: cleanRichHtml(fullDescription || ''),
      authorName: cleanPlainText(authorName),
      coAuthors: parseJsonArray(coAuthors),
      authorAffiliation: cleanPlainText(authorAffiliation || ''),
      authorCountry: cleanPlainText(authorCountry || ''),
      authorEmail: cleanPlainText(authorEmail || ''),
      showEmailPublicly: showEmailPublicly === 'true' || showEmailPublicly === true,
      category: catDoc._id,
      categoryName: catDoc.name,
      keywords: parseJsonArray(keywords),
      publicationDate: publicationDate ? new Date(publicationDate) : new Date(),
      scheduledPublishDate: scheduledPublishDate ? new Date(scheduledPublishDate) : undefined,
      journal: journalDoc?._id,
      journalName: journalDoc?.name || '',
      volume: cleanPlainText(volume || ''),
      issue: cleanPlainText(issue || ''),
      pageNumbers: cleanPlainText(pageNumbers || ''),
      doi: cleanPlainText(doi || ''),
      issn: cleanPlainText(issn || journalDoc?.issn || ''),
      pdfUrl,
      pdfPublicId,
      coverImageUrl,
      coverImagePublicId,
      references: parseJsonArray(references),
      citationInfo: cleanPlainText(citationInfo || ''),
      status,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      seo: {
        metaTitle: cleanPlainText(metaTitle || ''),
        metaDescription: cleanPlainText(metaDescription || ''),
      },
      createdBy: req.admin._id,
    });

    await logActivity({
      req,
      action: 'PAPER_CREATED',
      entityType: 'ResearchPaper',
      entityId: paper._id,
      details: `Created paper "${paper.title}" (${paper.status})`,
    });

    res.status(201).json({ success: true, data: paper });
  } catch (error) {
    next(error);
  }
};

exports.updatePaper = async (req, res, next) => {
  try {
    const paper = await ResearchPaper.findById(req.params.id);
    if (!paper) {
      return res.status(404).json({ success: false, message: 'Research paper not found.' });
    }

    const body = req.body;
    if (body.title && body.title !== paper.title) {
      paper.title = cleanPlainText(body.title);
      paper.slug = await generateUniqueSlug(ResearchPaper, body.title, paper._id);
    }
    if (body.subtitle !== undefined) paper.subtitle = cleanPlainText(body.subtitle);
    if (body.abstract !== undefined) paper.abstract = cleanRichHtml(body.abstract);
    if (body.fullDescription !== undefined) paper.fullDescription = cleanRichHtml(body.fullDescription);
    if (body.authorName !== undefined) paper.authorName = cleanPlainText(body.authorName);
    if (body.coAuthors !== undefined) paper.coAuthors = parseJsonArray(body.coAuthors);
    if (body.authorAffiliation !== undefined) paper.authorAffiliation = cleanPlainText(body.authorAffiliation);
    if (body.authorCountry !== undefined) paper.authorCountry = cleanPlainText(body.authorCountry);
    if (body.authorEmail !== undefined) paper.authorEmail = cleanPlainText(body.authorEmail);
    if (body.showEmailPublicly !== undefined) {
      paper.showEmailPublicly = body.showEmailPublicly === 'true' || body.showEmailPublicly === true;
    }

    if (body.category) {
      const catDoc = await Category.findById(body.category);
      if (catDoc) {
        paper.category = catDoc._id;
        paper.categoryName = catDoc.name;
      }
    }

    if (body.journal !== undefined) {
      if (body.journal) {
        const journalDoc = await Journal.findById(body.journal);
        paper.journal = journalDoc?._id;
        paper.journalName = journalDoc?.name || '';
        if (!body.issn && journalDoc?.issn) paper.issn = journalDoc.issn;
      } else {
        paper.journal = undefined;
        paper.journalName = '';
      }
    }

    if (body.keywords !== undefined) paper.keywords = parseJsonArray(body.keywords);
    if (body.references !== undefined) paper.references = parseJsonArray(body.references);
    if (body.publicationDate) paper.publicationDate = new Date(body.publicationDate);
    if (body.scheduledPublishDate !== undefined) {
      paper.scheduledPublishDate = body.scheduledPublishDate ? new Date(body.scheduledPublishDate) : undefined;
    }
    if (body.volume !== undefined) paper.volume = cleanPlainText(body.volume);
    if (body.issue !== undefined) paper.issue = cleanPlainText(body.issue);
    if (body.pageNumbers !== undefined) paper.pageNumbers = cleanPlainText(body.pageNumbers);
    if (body.doi !== undefined) paper.doi = cleanPlainText(body.doi);
    if (body.issn !== undefined) paper.issn = cleanPlainText(body.issn);
    if (body.citationInfo !== undefined) paper.citationInfo = cleanPlainText(body.citationInfo);
    if (body.status !== undefined) paper.status = body.status;
    if (body.isFeatured !== undefined) {
      paper.isFeatured = body.isFeatured === 'true' || body.isFeatured === true;
    }
    if (body.metaTitle !== undefined || body.metaDescription !== undefined) {
      paper.seo = {
        metaTitle: cleanPlainText(body.metaTitle ?? paper.seo?.metaTitle ?? ''),
        metaDescription: cleanPlainText(body.metaDescription ?? paper.seo?.metaDescription ?? ''),
      };
    }

    if (req.files?.pdf?.[0]) {
      const file = req.files.pdf[0];
      const oldPdf = { url: paper.pdfUrl, publicId: paper.pdfPublicId };
      const uploaded = await uploadBuffer({
        buffer: file.buffer,
        originalName: file.originalname,
        mimeType: file.mimetype,
        folder: 'research-papers',
        resourceType: 'pdf',
        uploadedBy: req.admin.email,
      });
      paper.pdfUrl = uploaded.url;
      paper.pdfPublicId = uploaded.publicId;
      if (oldPdf.publicId && oldPdf.publicId !== uploaded.publicId) {
        await deleteStoredAsset({
          url: oldPdf.url,
          publicId: oldPdf.publicId,
          resourceType: 'pdf',
          excludeModel: 'ResearchPaper',
          excludeId: paper._id,
        });
      }
    }

    if (body.removeCoverImage === 'true' || body.removeCoverImage === true) {
      if (paper.coverImagePublicId || paper.coverImageUrl) {
        await deleteStoredAsset({
          url: paper.coverImageUrl,
          publicId: paper.coverImagePublicId,
          resourceType: 'image',
          excludeModel: 'ResearchPaper',
          excludeId: paper._id,
        });
      }
      paper.coverImageUrl = '';
      paper.coverImagePublicId = '';
    }

    if (req.files?.coverImage?.[0]) {
      const img = req.files.coverImage[0];
      const oldCover = { url: paper.coverImageUrl, publicId: paper.coverImagePublicId };
      const uploadedImg = await uploadBuffer({
        buffer: img.buffer,
        originalName: img.originalname,
        mimeType: img.mimetype,
        folder: 'research-papers',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      paper.coverImageUrl = uploadedImg.url;
      paper.coverImagePublicId = uploadedImg.publicId;
      if (oldCover.publicId && oldCover.publicId !== uploadedImg.publicId) {
        await deleteStoredAsset({
          url: oldCover.url,
          publicId: oldCover.publicId,
          resourceType: 'image',
          excludeModel: 'ResearchPaper',
          excludeId: paper._id,
        });
      }
    }

    await paper.save();
    await logActivity({
      req,
      action: 'PAPER_UPDATED',
      entityType: 'ResearchPaper',
      entityId: paper._id,
      details: `Updated paper "${paper.title}"`,
    });

    res.json({ success: true, data: paper });
  } catch (error) {
    next(error);
  }
};

exports.updatePaperStatus = async (req, res, next) => {
  try {
    const { status, scheduledPublishDate } = req.body;
    const allowed = ['draft', 'scheduled', 'published', 'unpublished'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid publication status.' });
    }
    const paper = await ResearchPaper.findById(req.params.id);
    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }
    paper.status = status;
    if (status === 'published' && !paper.publicationDate) {
      paper.publicationDate = new Date();
    }
    if (status === 'scheduled' && scheduledPublishDate) {
      paper.scheduledPublishDate = new Date(scheduledPublishDate);
    }
    await paper.save();

    await logActivity({
      req,
      action: `PAPER_STATUS_${status.toUpperCase()}`,
      entityType: 'ResearchPaper',
      entityId: paper._id,
      details: `Changed status of "${paper.title}" to ${status}`,
    });

    res.json({ success: true, data: paper });
  } catch (error) {
    next(error);
  }
};

exports.deletePaper = async (req, res, next) => {
  try {
    const paper = await ResearchPaper.findByIdAndDelete(req.params.id);
    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }
    if (paper.pdfPublicId || paper.pdfUrl) {
      await deleteStoredAsset({ url: paper.pdfUrl, publicId: paper.pdfPublicId, resourceType: 'pdf' });
    }
    if (paper.coverImagePublicId || paper.coverImageUrl) {
      await deleteStoredAsset({ url: paper.coverImageUrl, publicId: paper.coverImagePublicId, resourceType: 'image' });
    }
    await logActivity({
      req,
      action: 'PAPER_DELETED',
      entityType: 'ResearchPaper',
      entityId: paper._id,
      details: `Deleted paper "${paper.title}"`,
    });
    res.json({ success: true, message: 'Research paper deleted.' });
  } catch (error) {
    next(error);
  }
};
