const mongoose = require('mongoose');

const editorialMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 120,
    },
    profileImageUrl: {
      type: String,
      default: '',
    },
    profileImagePublicId: {
      type: String,
      default: '',
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
      maxlength: 120,
    },
    qualification: {
      type: String,
      required: [true, 'Academic qualification is required'],
      trim: true,
      maxlength: 180,
    },
    institution: {
      type: String,
      required: [true, 'Institution is required'],
      trim: true,
      maxlength: 180,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: 100,
    },
    biography: {
      type: String,
      default: '',
      maxlength: 3000,
    },
    researchInterests: [
      {
        type: String,
        trim: true,
      },
    ],
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    showEmail: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

editorialMemberSchema.index({ order: 1, name: 1 });

module.exports = mongoose.model('EditorialMember', editorialMemberSchema);
