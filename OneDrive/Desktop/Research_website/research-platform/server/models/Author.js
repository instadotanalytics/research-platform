const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    showEmailPublicly: {
      type: Boolean,
      default: false,
    },
    affiliation: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      trim: true,
      default: '',
    },
    orcid: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    avatarPublicId: {
      type: String,
      default: '',
    },
    researchInterests: [
      {
        type: String,
        trim: true,
      },
    ],
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

authorSchema.index({ name: 'text', affiliation: 'text', country: 'text' });

module.exports = mongoose.model('Author', authorSchema);
