const mongoose = require('mongoose');

const additionalAuthorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    affiliation: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const supportingDocSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { _id: false }
);

const paperSubmissionSchema = new mongoose.Schema(
  {
    submissionId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    // Step 1: Author Info
    fullName: {
      type: String,
      required: [true, 'Author full name is required'],
      trim: true,
      maxlength: 150,
    },
    email: {
      type: String,
      required: [true, 'Author email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
      maxlength: 40,
    },
    institution: {
      type: String,
      required: [true, 'Institution or University is required'],
      trim: true,
      maxlength: 220,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: 100,
    },
    additionalAuthors: [additionalAuthorSchema],

    // Step 2: Research Info
    title: {
      type: String,
      required: [true, 'Research paper title is required'],
      trim: true,
      maxlength: 300,
    },
    abstract: {
      type: String,
      required: [true, 'Abstract is required'],
      maxlength: 10000,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Research category is required'],
    },
    categoryName: {
      type: String,
      default: '',
      trim: true,
    },
    keywords: [
      {
        type: String,
        trim: true,
      },
    ],
    journalPreference: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journal',
    },
    journalPreferenceName: {
      type: String,
      default: '',
      trim: true,
    },

    // Step 3: Documents
    manuscriptPdfUrl: {
      type: String,
      required: [true, 'Manuscript PDF is required'],
    },
    manuscriptPdfPublicId: {
      type: String,
      default: '',
    },
    supportingDocs: [supportingDocSchema],
    coverLetterUrl: {
      type: String,
      default: '',
    },
    coverLetterPublicId: {
      type: String,
      default: '',
    },

    // Step 4: Declarations
    declarations: {
      originality: { type: Boolean, required: true },
      copyright: { type: Boolean, required: true },
      ethics: { type: Boolean, required: true },
      notPublishedElsewhere: { type: Boolean, required: true },
    },

    // Editorial Workflow
    status: {
      type: String,
      enum: [
        'Pending Review',
        'Under Review',
        'Revision Required',
        'Accepted',
        'Rejected',
        'Published',
      ],
      default: 'Pending Review',
    },
    privateNotes: {
      type: String,
      default: '',
    },
    authorFeedback: {
      type: String,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    reviewedAt: {
      type: Date,
    },
    publishedPaper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ResearchPaper',
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

paperSubmissionSchema.index({ submissionId: 1, email: 1 });
paperSubmissionSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('PaperSubmission', paperSubmissionSchema);
