const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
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
    eventType: {
      type: String,
      enum: ['Conference', 'Symposium', 'Workshop', 'Webinar', 'Colloquium'],
      default: 'Conference',
    },
    summary: {
      type: String,
      required: [true, 'Event summary is required'],
      maxlength: 600,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
    },
    location: {
      type: String,
      required: [true, 'Location or venue is required'],
      trim: true,
    },
    isVirtual: {
      type: Boolean,
      default: false,
    },
    registrationUrl: {
      type: String,
      default: '',
      trim: true,
    },
    coverImageUrl: {
      type: String,
      default: '',
    },
    coverImagePublicId: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Past'],
      default: 'Upcoming',
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

eventSchema.index({ isPublished: 1, startDate: 1 });

module.exports = mongoose.model('Event', eventSchema);
