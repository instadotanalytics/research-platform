const Journal = require('../models/Journal');
const ResearchPaper = require('../models/ResearchPaper');
const { generateUniqueSlug } = require('../utils/slug');
const { cleanPlainText, cleanRichHtml } = require('../utils/sanitize');
const { uploadBuffer, deleteStoredAsset } = require('../services/storageService');
const { logActivity } = require('../services/activityService');

exports.getPublicJournals = async (req, res, next) => {
  try {
    const journals = await Journal.find({ isActive: true })
      .populate('editorialBoard', 'name designation institution country profileImageUrl')
      .sort({ name: 1 })
      .lean();

    const paperCounts = await ResearchPaper.aggregate([
      { $match: { status: 'published', journal: { $ne: null } } },
      { $group: { _id: '$journal', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(paperCounts.map((c) => [String(c._id), c.count]));

    const enriched = journals.map((j) => ({
      ...j,
      paperCount: countMap.get(String(j._id)) || 0,
    }));

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

exports.getPublicJournalBySlug = async (req, res, next) => {
  try {
    const journal = await Journal.findOne({ slug: req.params.slug, isActive: true })
      .populate('editorialBoard', 'name designation qualification institution country profileImageUrl researchInterests')
      .lean();

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found.' });
    }

    const papers = await ResearchPaper.find({ journal: journal._id, status: 'published' })
      .select('title slug authorName publicationDate volume issue pageNumbers doi abstract pdfUrl categoryName')
      .sort({ publicationDate: -1 })
      .lean();

    res.json({ success: true, data: { journal, papers } });
  } catch (error) {
    next(error);
  }
};

exports.getAdminJournals = async (req, res, next) => {
  try {
    const journals = await Journal.find()
      .populate('editorialBoard', 'name designation')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: journals });
  } catch (error) {
    next(error);
  }
};

exports.createJournal = async (req, res, next) => {
  try {
    const {
      name,
      abbreviation,
      issn = '',
      description,
      researchScope = '',
      publicationFrequency = 'Quarterly',
      editorialBoard = [],
      guidelines = '',
      volumes = [],
      isActive = true,
      coverImageUrl: existingCover = '',
    } = req.body;

    if (!name || !abbreviation || !description) {
      return res.status(400).json({
        success: false,
        message: 'Journal name, abbreviation, and description are required.',
      });
    }

    let coverImageUrl = existingCover;
    let coverImagePublicId = '';
    if (req.file) {
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'journals',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      coverImageUrl = uploaded.url;
      coverImagePublicId = uploaded.publicId;
    }

    const slug = await generateUniqueSlug(Journal, name);
    const parsedBoard = typeof editorialBoard === 'string' ? JSON.parse(editorialBoard || '[]') : editorialBoard;
    const parsedVolumes = typeof volumes === 'string' ? JSON.parse(volumes || '[]') : volumes;

    const journal = await Journal.create({
      name: cleanPlainText(name),
      slug,
      abbreviation: cleanPlainText(abbreviation),
      issn: cleanPlainText(issn),
      description: cleanRichHtml(description),
      coverImageUrl,
      coverImagePublicId,
      researchScope: cleanRichHtml(researchScope),
      publicationFrequency: cleanPlainText(publicationFrequency),
      editorialBoard: Array.isArray(parsedBoard) ? parsedBoard : [],
      guidelines: cleanRichHtml(guidelines),
      volumes: Array.isArray(parsedVolumes) ? parsedVolumes : [],
      isActive: isActive === 'true' || isActive === true,
    });

    await logActivity({
      req,
      action: 'JOURNAL_CREATED',
      entityType: 'Journal',
      entityId: journal._id,
      details: `Created journal "${journal.name}"`,
    });

    res.status(201).json({ success: true, data: journal });
  } catch (error) {
    next(error);
  }
};

exports.updateJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findById(req.params.id);
    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found.' });
    }

    const body = req.body;
    if (body.name && body.name !== journal.name) {
      journal.name = cleanPlainText(body.name);
      journal.slug = await generateUniqueSlug(Journal, body.name, journal._id);
    }
    if (body.abbreviation !== undefined) journal.abbreviation = cleanPlainText(body.abbreviation);
    if (body.issn !== undefined) journal.issn = cleanPlainText(body.issn);
    if (body.description !== undefined) journal.description = cleanRichHtml(body.description);
    if (body.researchScope !== undefined) journal.researchScope = cleanRichHtml(body.researchScope);
    if (body.publicationFrequency !== undefined) {
      journal.publicationFrequency = cleanPlainText(body.publicationFrequency);
    }
    if (body.guidelines !== undefined) journal.guidelines = cleanRichHtml(body.guidelines);
    if (body.editorialBoard !== undefined) {
      journal.editorialBoard =
        typeof body.editorialBoard === 'string'
          ? JSON.parse(body.editorialBoard || '[]')
          : body.editorialBoard;
    }
    if (body.volumes !== undefined) {
      journal.volumes =
        typeof body.volumes === 'string' ? JSON.parse(body.volumes || '[]') : body.volumes;
    }
    if (body.isActive !== undefined) {
      journal.isActive = body.isActive === 'true' || body.isActive === true;
    }

    if (body.removeCoverImage === 'true' || body.removeCoverImage === true) {
      if (journal.coverImagePublicId || journal.coverImageUrl) {
        await deleteStoredAsset({
          url: journal.coverImageUrl,
          publicId: journal.coverImagePublicId,
          resourceType: 'image',
          excludeModel: 'Journal',
          excludeId: journal._id,
        });
      }
      journal.coverImageUrl = '';
      journal.coverImagePublicId = '';
    }

    if (req.file) {
      const oldImg = { url: journal.coverImageUrl, publicId: journal.coverImagePublicId };
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'journals',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      journal.coverImageUrl = uploaded.url;
      journal.coverImagePublicId = uploaded.publicId;
      if (oldImg.publicId && oldImg.publicId !== uploaded.publicId) {
        await deleteStoredAsset({
          url: oldImg.url,
          publicId: oldImg.publicId,
          resourceType: 'image',
          excludeModel: 'Journal',
          excludeId: journal._id,
        });
      }
    }

    await journal.save();
    await logActivity({
      req,
      action: 'JOURNAL_UPDATED',
      entityType: 'Journal',
      entityId: journal._id,
      details: `Updated journal "${journal.name}"`,
    });

    res.json({ success: true, data: journal });
  } catch (error) {
    next(error);
  }
};

exports.deleteJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findByIdAndDelete(req.params.id);
    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found.' });
    }
    if (journal.coverImagePublicId || journal.coverImageUrl) {
      await deleteStoredAsset({
        url: journal.coverImageUrl,
        publicId: journal.coverImagePublicId,
        resourceType: 'image',
      });
    }
    await logActivity({
      req,
      action: 'JOURNAL_DELETED',
      entityType: 'Journal',
      entityId: journal._id,
      details: `Deleted journal "${journal.name}"`,
    });
    res.json({ success: true, message: 'Journal deleted.' });
  } catch (error) {
    next(error);
  }
};
