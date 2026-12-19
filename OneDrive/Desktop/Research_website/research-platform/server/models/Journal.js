const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    issueNumber: { type: String, required: true, trim: true },
    title: { type: String, default: '', trim: true },
    publishedAt: { type: Date },
  },
  { _id: false }
);

const volumeSchema = new mongoose.Schema(
  {
    volumeNumber: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    issues: [issueSchema],
  },
  { _id: false }
);

const journalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Journal name is required'],
      unique: true,
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    abbreviation: {
      type: String,
      required: [true, 'Journal abbreviation is required'],
      trim: true,
      maxlength: 40,
    },
    issn: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 3000,
    },
    coverImageUrl: {
      type: String,
      default: '',
    },
    coverImagePublicId: {
      type: String,
      default: '',
    },
    researchScope: {
      type: String,
      default: '',
      maxlength: 3000,
    },
    publicationFrequency: {
      type: String,
      default: 'Quarterly',
      trim: true,
    },
    editorialBoard: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EditorialMember',
      },
    ],
    guidelines: {
      type: String,
      default: '',
    },
    volumes: [volumeSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

journalSchema.index({ name: 'text', abbreviation: 'text', researchScope: 'text' });

module.exports = mongoose.model('Journal', journalSchema);
