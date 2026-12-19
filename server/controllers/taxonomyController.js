const Category = require('../models/Category');
const Author = require('../models/Author');
const EditorialMember = require('../models/EditorialMember');
const ResearchPaper = require('../models/ResearchPaper');
const { generateUniqueSlug } = require('../utils/slug');
const { cleanPlainText } = require('../utils/sanitize');
const { uploadBuffer, deleteStoredAsset } = require('../services/storageService');
const { logActivity } = require('../services/activityService');

// CATEGORIES
exports.getCategories = async (req, res, next) => {
  try {
    const includeInactive = req.query.all === 'true' && Boolean(req.admin);
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ order: 1, name: 1 }).lean();

    const counts = await ResearchPaper.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      paperCount: countMap.get(String(cat._id)) || 0,
    }));

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, description = '', icon = 'BookOpen', order = 0, isActive = true } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }
    const slug = await generateUniqueSlug(Category, name);
    let imageUrl = '';
    let imagePublicId = '';
    if (req.file) {
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'categories',
        resourceType: 'image',
        altText: `${cleanPlainText(name)} category illustration`,
        uploadedBy: req.admin?.email || 'admin',
      });
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }
    const category = await Category.create({
      name: cleanPlainText(name),
      slug,
      description: cleanPlainText(description),
      icon: cleanPlainText(icon),
      imageUrl,
      imagePublicId,
      order: Number(order) || 0,
      isActive: isActive === 'false' ? false : Boolean(isActive),
    });
    await logActivity({
      req,
      action: 'CATEGORY_CREATED',
      entityType: 'Category',
      entityId: category._id,
      details: `Created category "${category.name}"`,
    });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    const { name, description, icon, order, isActive, removeImage } = req.body;
    if (name && name !== category.name) {
      category.name = cleanPlainText(name);
      category.slug = await generateUniqueSlug(Category, name, category._id);
    }
    if (description !== undefined) category.description = cleanPlainText(description);
    if (icon !== undefined) category.icon = cleanPlainText(icon);
    if (order !== undefined) category.order = Number(order) || 0;
    if (isActive !== undefined) category.isActive = isActive === 'false' ? false : Boolean(isActive);

    if (req.file) {
      const prevUrl = category.imageUrl;
      const prevPublicId = category.imagePublicId;
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'categories',
        resourceType: 'image',
        altText: `${category.name} category illustration`,
        uploadedBy: req.admin?.email || 'admin',
      });
      category.imageUrl = uploaded.url;
      category.imagePublicId = uploaded.publicId;
      if (prevUrl || prevPublicId) {
        await deleteStoredAsset({
          url: prevUrl,
          publicId: prevPublicId,
          excludeModel: 'Category',
          excludeId: category._id,
        });
      }
    } else if (removeImage === 'true' && (category.imageUrl || category.imagePublicId)) {
      await deleteStoredAsset({
        url: category.imageUrl,
        publicId: category.imagePublicId,
        excludeModel: 'Category',
        excludeId: category._id,
      });
      category.imageUrl = '';
      category.imagePublicId = '';
    }

    await category.save();
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }
    if (category.imageUrl) {
      await deleteStoredAsset({ url: category.imageUrl, publicId: category.imagePublicId });
    }
    res.json({ success: true, message: 'Category deleted.' });
  } catch (error) {
    next(error);
  }
};

// AUTHORS
exports.getAuthors = async (req, res, next) => {
  try {
    const { q = '' } = req.query;
    const filter = {};
    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { affiliation: regex }, { country: regex }];
    }

    const authors = await Author.find(filter).sort({ name: 1 }).lean();

    const paperStats = await ResearchPaper.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: { $toLower: '$authorName' }, count: { $sum: 1 } } },
    ]);
    const statsMap = new Map(paperStats.map((s) => [s._id, s.count]));

    const enriched = authors.map((a) => ({
      ...a,
      email: a.showEmailPublicly ? a.email : '',
      paperCount: statsMap.get(a.name.toLowerCase()) || 0,
    }));

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

exports.createAuthor = async (req, res, next) => {
  try {
    const {
      name,
      email = '',
      showEmailPublicly = false,
      affiliation = '',
      country = '',
      orcid = '',
      bio = '',
      researchInterests = [],
      isFeatured = false,
      avatarUrl: existingAvatar = '',
    } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Author name is required.' });
    }

    let avatarUrl = existingAvatar;
    let avatarPublicId = '';
    if (req.file) {
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'authors',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      avatarUrl = uploaded.url;
      avatarPublicId = uploaded.publicId;
    }

    const slug = await generateUniqueSlug(Author, name);
    const interests = Array.isArray(researchInterests)
      ? researchInterests
      : typeof researchInterests === 'string'
      ? researchInterests.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const author = await Author.create({
      name: cleanPlainText(name),
      slug,
      email: cleanPlainText(email).toLowerCase(),
      showEmailPublicly: showEmailPublicly === 'true' || showEmailPublicly === true,
      affiliation: cleanPlainText(affiliation),
      country: cleanPlainText(country),
      orcid: cleanPlainText(orcid),
      bio: cleanPlainText(bio),
      avatarUrl,
      avatarPublicId,
      researchInterests: interests,
      isFeatured: isFeatured === 'true' || isFeatured === true,
    });

    await logActivity({
      req,
      action: 'AUTHOR_CREATED',
      entityType: 'Author',
      entityId: author._id,
      details: `Added author "${author.name}"`,
    });

    res.status(201).json({ success: true, data: author });
  } catch (error) {
    next(error);
  }
};

exports.updateAuthor = async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found.' });
    }
    const body = req.body;
    if (body.name && body.name !== author.name) {
      author.name = cleanPlainText(body.name);
      author.slug = await generateUniqueSlug(Author, body.name, author._id);
    }
    if (body.email !== undefined) author.email = cleanPlainText(body.email).toLowerCase();
    if (body.showEmailPublicly !== undefined) {
      author.showEmailPublicly = body.showEmailPublicly === 'true' || body.showEmailPublicly === true;
    }
    if (body.affiliation !== undefined) author.affiliation = cleanPlainText(body.affiliation);
    if (body.country !== undefined) author.country = cleanPlainText(body.country);
    if (body.orcid !== undefined) author.orcid = cleanPlainText(body.orcid);
    if (body.bio !== undefined) author.bio = cleanPlainText(body.bio);
    if (body.isFeatured !== undefined) {
      author.isFeatured = body.isFeatured === 'true' || body.isFeatured === true;
    }
    if (body.researchInterests !== undefined) {
      author.researchInterests = Array.isArray(body.researchInterests)
        ? body.researchInterests
        : String(body.researchInterests).split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (body.removeAvatar === 'true' || body.removeAvatar === true) {
      if (author.avatarPublicId || author.avatarUrl) {
        await deleteStoredAsset({
          url: author.avatarUrl,
          publicId: author.avatarPublicId,
          resourceType: 'image',
          excludeModel: 'Author',
          excludeId: author._id,
        });
      }
      author.avatarUrl = '';
      author.avatarPublicId = '';
    }

    if (req.file) {
      const oldAvatar = { url: author.avatarUrl, publicId: author.avatarPublicId };
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'authors',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      author.avatarUrl = uploaded.url;
      author.avatarPublicId = uploaded.publicId;
      if (oldAvatar.publicId && oldAvatar.publicId !== uploaded.publicId) {
        await deleteStoredAsset({
          url: oldAvatar.url,
          publicId: oldAvatar.publicId,
          resourceType: 'image',
          excludeModel: 'Author',
          excludeId: author._id,
        });
      }
    }

    await author.save();
    res.json({ success: true, data: author });
  } catch (error) {
    next(error);
  }
};

exports.deleteAuthor = async (req, res, next) => {
  try {
    const author = await Author.findByIdAndDelete(req.params.id);
    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found.' });
    }
    if (author.avatarPublicId || author.avatarUrl) {
      await deleteStoredAsset({
        url: author.avatarUrl,
        publicId: author.avatarPublicId,
        resourceType: 'image',
      });
    }
    res.json({ success: true, message: 'Author removed.' });
  } catch (error) {
    next(error);
  }
};

// EDITORIAL BOARD
exports.getEditorialBoard = async (req, res, next) => {
  try {
    const includeInactive = req.query.all === 'true' && Boolean(req.admin);
    const filter = includeInactive ? {} : { isActive: true };
    const members = await EditorialMember.find(filter).sort({ order: 1, name: 1 }).lean();

    const sanitized = members.map((m) => ({
      ...m,
      email: includeInactive || m.showEmail ? m.email : '',
    }));

    res.json({ success: true, data: sanitized });
  } catch (error) {
    next(error);
  }
};

exports.createEditorialMember = async (req, res, next) => {
  try {
    const {
      name,
      designation,
      qualification,
      institution,
      country,
      biography = '',
      researchInterests = [],
      email = '',
      showEmail = false,
      order = 0,
      isActive = true,
      profileImageUrl: existingUrl = '',
    } = req.body;

    if (!name || !designation || !qualification || !institution || !country) {
      return res.status(400).json({
        success: false,
        message: 'Name, designation, qualification, institution, and country are required.',
      });
    }

    let profileImageUrl = existingUrl;
    let profileImagePublicId = '';
    if (req.file) {
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'editorial-board',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      profileImageUrl = uploaded.url;
      profileImagePublicId = uploaded.publicId;
    }

    const interests = Array.isArray(researchInterests)
      ? researchInterests
      : typeof researchInterests === 'string'
      ? researchInterests.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const member = await EditorialMember.create({
      name: cleanPlainText(name),
      profileImageUrl,
      profileImagePublicId,
      designation: cleanPlainText(designation),
      qualification: cleanPlainText(qualification),
      institution: cleanPlainText(institution),
      country: cleanPlainText(country),
      biography: cleanPlainText(biography),
      researchInterests: interests,
      email: cleanPlainText(email).toLowerCase(),
      showEmail: showEmail === 'true' || showEmail === true,
      order: Number(order) || 0,
      isActive: isActive === 'true' || isActive === true,
    });

    await logActivity({
      req,
      action: 'EDITORIAL_MEMBER_CREATED',
      entityType: 'EditorialMember',
      entityId: member._id,
      details: `Added editorial member "${member.name}"`,
    });

    res.status(201).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

exports.updateEditorialMember = async (req, res, next) => {
  try {
    const member = await EditorialMember.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Editorial member not found.' });
    }

    const body = req.body;
    if (body.name !== undefined) member.name = cleanPlainText(body.name);
    if (body.designation !== undefined) member.designation = cleanPlainText(body.designation);
    if (body.qualification !== undefined) member.qualification = cleanPlainText(body.qualification);
    if (body.institution !== undefined) member.institution = cleanPlainText(body.institution);
    if (body.country !== undefined) member.country = cleanPlainText(body.country);
    if (body.biography !== undefined) member.biography = cleanPlainText(body.biography);
    if (body.email !== undefined) member.email = cleanPlainText(body.email).toLowerCase();
    if (body.showEmail !== undefined) member.showEmail = body.showEmail === 'true' || body.showEmail === true;
    if (body.order !== undefined) member.order = Number(body.order) || 0;
    if (body.isActive !== undefined) member.isActive = body.isActive === 'true' || body.isActive === true;
    if (body.researchInterests !== undefined) {
      member.researchInterests = Array.isArray(body.researchInterests)
        ? body.researchInterests
        : String(body.researchInterests).split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (body.removeProfileImage === 'true' || body.removeProfileImage === true) {
      if (member.profileImagePublicId || member.profileImageUrl) {
        await deleteStoredAsset({
          url: member.profileImageUrl,
          publicId: member.profileImagePublicId,
          resourceType: 'image',
          excludeModel: 'EditorialMember',
          excludeId: member._id,
        });
      }
      member.profileImageUrl = '';
      member.profileImagePublicId = '';
    }

    if (req.file) {
      const oldImg = { url: member.profileImageUrl, publicId: member.profileImagePublicId };
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'editorial-board',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      member.profileImageUrl = uploaded.url;
      member.profileImagePublicId = uploaded.publicId;
      if (oldImg.publicId && oldImg.publicId !== uploaded.publicId) {
        await deleteStoredAsset({
          url: oldImg.url,
          publicId: oldImg.publicId,
          resourceType: 'image',
          excludeModel: 'EditorialMember',
          excludeId: member._id,
        });
      }
    }

    await member.save();
    res.json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

exports.deleteEditorialMember = async (req, res, next) => {
  try {
    const member = await EditorialMember.findByIdAndDelete(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Editorial member not found.' });
    }
    if (member.profileImagePublicId || member.profileImageUrl) {
      await deleteStoredAsset({
        url: member.profileImageUrl,
        publicId: member.profileImagePublicId,
        resourceType: 'image',
      });
    }
    res.json({ success: true, message: 'Editorial member removed.' });
  } catch (error) {
    next(error);
  }
};
