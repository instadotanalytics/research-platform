const mongoose = require('mongoose');

const mediaAssetSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    folder: { type: String, default: 'general' },
    storage: { type: String, enum: ['cloudinary', 'local'], default: 'cloudinary' },
    resourceType: { type: String, enum: ['pdf', 'image', 'document'], default: 'document' },
    cloudinaryResourceType: { type: String, enum: ['image', 'raw', 'video'], default: 'image' },
    mimeType: { type: String, default: '' },
    sizeBytes: { type: Number, default: 0 },
    altText: { type: String, default: '' },
    uploadedBy: { type: String, default: 'system' },
  },
  { timestamps: true }
);

mediaAssetSchema.index({ createdAt: -1, resourceType: 1, folder: 1 });

module.exports = mongoose.model('MediaAsset', mediaAssetSchema);
