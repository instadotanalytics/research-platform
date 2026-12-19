const mongoose = require('mongoose');

const coAuthorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    affiliation: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
  },
  { _id: false }
);

const researchPaperSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Research paper title is required'],
      trim: true,
      maxlength: 300,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 350,
    },
    abstract: {
      type: String,
      required: [true, 'Abstract is required'],
      maxlength: 10000,
    },
    fullDescription: {
      type: String,
      default: '',
    },
    authorName: {
      type: String,
      required: [true, 'Primary author name is required'],
      trim: true,
      maxlength: 150,
    },
    authorRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
    },
    coAuthors: [coAuthorSchema],
    authorAffiliation: {
      type: String,
      default: '',
      trim: true,
      maxlength: 250,
    },
    authorCountry: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    authorEmail: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    showEmailPublicly: {
      type: Boolean,
      default: false,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Research category is required'],
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },
    keywords: [
      {
        type: String,
        trim: true,
      },
    ],
    publicationDate: {
      type: Date,
      default: Date.now,
    },
    scheduledPublishDate: {
      type: Date,
    },
    journal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journal',
    },
    journalName: {
      type: String,
      default: '',
      trim: true,
    },
    volume: {
      type: String,
      default: '',
      trim: true,
    },
    issue: {
      type: String,
      default: '',
      trim: true,
    },
    pageNumbers: {
      type: String,
      default: '',
      trim: true,
    },
    doi: {
      type: String,
      default: '',
      trim: true,
    },
    issn: {
      type: String,
      default: '',
      trim: true,
    },
    pdfUrl: {
      type: String,
      required: [true, 'Research PDF is required'],
    },
    pdfPublicId: {
      type: String,
      default: '',
    },
    coverImageUrl: {
      type: String,
      default: '',
    },
    coverImagePublicId: {
      type: String,
      default: '',
    },
    references: [
      {
        type: String,
        trim: true,
      },
    ],
    citationInfo: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'published', 'unpublished'],
      default: 'draft',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    downloadsCount: {
      type: Number,
      default: 0,
    },
    sourceSubmission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PaperSubmission',
    },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  { timestamps: true }
);

researchPaperSchema.index({
  title: 'text',
  subtitle: 'text',
  abstract: 'text',
  authorName: 'text',
  keywords: 'text',
});
researchPaperSchema.index({ status: 1, publicationDate: -1 });
researchPaperSchema.index({ category: 1, status: 1 });
researchPaperSchema.index({ journal: 1, status: 1 });

module.exports = mongoose.model('ResearchPaper', researchPaperSchema);
