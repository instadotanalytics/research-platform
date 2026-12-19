const Blog = require('../models/Blog');
const { generateUniqueSlug } = require('../utils/slug');
const { cleanPlainText, cleanRichHtml } = require('../utils/sanitize');
const { uploadBuffer, deleteStoredAsset } = require('../services/storageService');
const { logActivity } = require('../services/activityService');

const parseTags = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try {
    const parsed = JSON.parse(val);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    return val.split(',').map((t) => t.trim()).filter(Boolean);
  }
  return [];
};

exports.getPublicBlogs = async (req, res, next) => {
  try {
    const { q = '', category = '', tag = '', page = 1, limit = 12 } = req.query;
    const filter = { status: 'published' };
    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));

    const [blogs, total, categories] = await Promise.all([
      Blog.find(filter)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Blog.countDocuments(filter),
      Blog.distinct('category', { status: 'published' }),
    ]);

    res.json({
      success: true,
      data: {
        blogs,
        categories,
        pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getPublicBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).lean();

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Article not found.' });
    }

    const related = await Blog.find({
      _id: { $ne: blog._id },
      status: 'published',
      $or: [{ category: blog.category }, { tags: { $in: blog.tags || [] } }],
    })
      .select('title slug excerpt featuredImageUrl category publishedAt authorName')
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean();

    res.json({ success: true, data: { blog, related } });
  } catch (error) {
    next(error);
  }
};

exports.getAdminBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: blogs });
  } catch (error) {
    next(error);
  }
};

exports.createBlog = async (req, res, next) => {
  try {
    const {
      title,
      excerpt,
      content,
      category = 'Academic Publishing',
      tags,
      authorName = 'Meridian Editorial Team',
      status = 'draft',
      metaTitle = '',
      metaDescription = '',
      canonicalUrl = '',
      featuredImageUrl: existingImage = '',
    } = req.body;

    if (!title || !excerpt || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title, excerpt, and article content are required.',
      });
    }

    let featuredImageUrl = existingImage;
    let featuredImagePublicId = '';
    if (req.file) {
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'blogs',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      featuredImageUrl = uploaded.url;
      featuredImagePublicId = uploaded.publicId;
    }

    const slug = await generateUniqueSlug(Blog, title);
    const blog = await Blog.create({
      title: cleanPlainText(title),
      slug,
      excerpt: cleanPlainText(excerpt),
      content: cleanRichHtml(content),
      featuredImageUrl,
      featuredImagePublicId,
      category: cleanPlainText(category),
      tags: parseTags(tags),
      authorName: cleanPlainText(authorName),
      status,
      publishedAt: status === 'published' ? new Date() : undefined,
      seo: {
        metaTitle: cleanPlainText(metaTitle),
        metaDescription: cleanPlainText(metaDescription),
        canonicalUrl: cleanPlainText(canonicalUrl),
      },
    });

    await logActivity({
      req,
      action: 'BLOG_CREATED',
      entityType: 'Blog',
      entityId: blog._id,
      details: `Created article "${blog.title}" (${blog.status})`,
    });

    res.status(201).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

exports.updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Article not found.' });
    }

    const body = req.body;
    if (body.title && body.title !== blog.title) {
      blog.title = cleanPlainText(body.title);
      blog.slug = await generateUniqueSlug(Blog, body.title, blog._id);
    }
    if (body.excerpt !== undefined) blog.excerpt = cleanPlainText(body.excerpt);
    if (body.content !== undefined) blog.content = cleanRichHtml(body.content);
    if (body.category !== undefined) blog.category = cleanPlainText(body.category);
    if (body.tags !== undefined) blog.tags = parseTags(body.tags);
    if (body.authorName !== undefined) blog.authorName = cleanPlainText(body.authorName);
    if (body.status !== undefined) {
      blog.status = body.status;
      if (body.status === 'published' && !blog.publishedAt) {
        blog.publishedAt = new Date();
      }
    }
    if (body.metaTitle !== undefined || body.metaDescription !== undefined || body.canonicalUrl !== undefined) {
      blog.seo = {
        metaTitle: cleanPlainText(body.metaTitle ?? blog.seo?.metaTitle ?? ''),
        metaDescription: cleanPlainText(body.metaDescription ?? blog.seo?.metaDescription ?? ''),
        canonicalUrl: cleanPlainText(body.canonicalUrl ?? blog.seo?.canonicalUrl ?? ''),
      };
    }

    if (body.removeFeaturedImage === 'true' || body.removeFeaturedImage === true) {
      if (blog.featuredImagePublicId || blog.featuredImageUrl) {
        await deleteStoredAsset({
          url: blog.featuredImageUrl,
          publicId: blog.featuredImagePublicId,
          resourceType: 'image',
          excludeModel: 'Blog',
          excludeId: blog._id,
        });
      }
      blog.featuredImageUrl = '';
      blog.featuredImagePublicId = '';
    }

    if (req.file) {
      const oldImg = { url: blog.featuredImageUrl, publicId: blog.featuredImagePublicId };
      const uploaded = await uploadBuffer({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        folder: 'blogs',
        resourceType: 'image',
        uploadedBy: req.admin.email,
      });
      blog.featuredImageUrl = uploaded.url;
      blog.featuredImagePublicId = uploaded.publicId;
      if (oldImg.publicId && oldImg.publicId !== uploaded.publicId) {
        await deleteStoredAsset({
          url: oldImg.url,
          publicId: oldImg.publicId,
          resourceType: 'image',
          excludeModel: 'Blog',
          excludeId: blog._id,
        });
      }
    }

    await blog.save();
    await logActivity({
      req,
      action: 'BLOG_UPDATED',
      entityType: 'Blog',
      entityId: blog._id,
      details: `Updated article "${blog.title}"`,
    });

    res.json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Article not found.' });
    }
    if (blog.featuredImagePublicId || blog.featuredImageUrl) {
      await deleteStoredAsset({
        url: blog.featuredImageUrl,
        publicId: blog.featuredImagePublicId,
        resourceType: 'image',
      });
    }
    await logActivity({
      req,
      action: 'BLOG_DELETED',
      entityType: 'Blog',
      entityId: blog._id,
      details: `Deleted article "${blog.title}"`,
    });
    res.json({ success: true, message: 'Blog article deleted.' });
  } catch (error) {
    next(error);
  }
};
