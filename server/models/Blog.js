const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      maxlength: 250,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: [true, 'Excerpt is required'],
      maxlength: 600,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    featuredImageUrl: {
      type: String,
      default: '',
    },
    featuredImagePublicId: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Blog category is required'],
      trim: true,
      default: 'Academic Publishing',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    authorName: {
      type: String,
      default: 'Meridian Editorial Team',
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    publishedAt: {
      type: Date,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      canonicalUrl: { type: String, default: '' },
      keywords: [{ type: String, trim: true }],
    },
  },
  { timestamps: true }
);

blogSchema.index({ title: 'text', excerpt: 'text', tags: 'text' });
blogSchema.index({ status: 1, publishedAt: -1 });

module.exports = mongoose.model('Blog', blogSchema);
