const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const MediaAsset = require('../models/MediaAsset');
const ResearchPaper = require('../models/ResearchPaper');
const PaperSubmission = require('../models/PaperSubmission');
const Blog = require('../models/Blog');
const Author = require('../models/Author');
const EditorialMember = require('../models/EditorialMember');
const Journal = require('../models/Journal');
const Category = require('../models/Category');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const WebsiteSettings = require('../models/WebsiteSettings');
const { isPdfMagicBytes, isImageMagicBytes } = require('../middleware/upload');

const UPLOADS_ROOT = path.join(__dirname, '..', 'uploads');

const ALLOWED_FOLDERS = new Set([
  'logo',
  'homepage',
  'blogs',
  'research-papers',
  'categories',
  'authors',
  'editorial-board',
  'journals',
  'events',
  'announcements',
  'gallery',
  'submissions',
  'general',
]);

const normalizeFolder = (folder = 'general') => {
  const clean = String(folder).replace(/^research-platform\//, '').trim();
  if (ALLOWED_FOLDERS.has(clean)) return clean;
  if (clean.startsWith('submissions')) return 'research-papers';
  return 'general';
};

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Check whether a Cloudinary publicId is still referenced in any collection
const isAssetReferencedElsewhere = async (publicId, excludeModel = null, excludeId = null) => {
  if (!publicId) return false;
  const excludeQuery = excludeId ? { _id: { $ne: excludeId } } : {};

  const checks = await Promise.all([
    ResearchPaper.exists({
      ...(excludeModel === 'ResearchPaper' ? excludeQuery : {}),
      $or: [{ pdfPublicId: publicId }, { coverImagePublicId: publicId }],
    }),
    PaperSubmission.exists({
      ...(excludeModel === 'PaperSubmission' ? excludeQuery : {}),
      $or: [
        { manuscriptPdfPublicId: publicId },
        { coverLetterPublicId: publicId },
        { 'supportingDocs.publicId': publicId },
      ],
    }),
    Blog.exists({
      ...(excludeModel === 'Blog' ? excludeQuery : {}),
      featuredImagePublicId: publicId,
    }),
    Author.exists({
      ...(excludeModel === 'Author' ? excludeQuery : {}),
      avatarPublicId: publicId,
    }),
    EditorialMember.exists({
      ...(excludeModel === 'EditorialMember' ? excludeQuery : {}),
      profileImagePublicId: publicId,
    }),
    Journal.exists({
      ...(excludeModel === 'Journal' ? excludeQuery : {}),
      coverImagePublicId: publicId,
    }),
    Category.exists({
      ...(excludeModel === 'Category' ? excludeQuery : {}),
      imagePublicId: publicId,
    }),
    Event.exists({
      ...(excludeModel === 'Event' ? excludeQuery : {}),
      coverImagePublicId: publicId,
    }),
    Announcement.exists({
      ...(excludeModel === 'Announcement' ? excludeQuery : {}),
      imagePublicId: publicId,
    }),
    WebsiteSettings.exists({
      ...(excludeModel === 'WebsiteSettings' ? excludeQuery : {}),
      $or: [
        { logoPublicId: publicId },
        { 'hero.bannerImagePublicId': publicId },
        { 'gallery.publicId': publicId },
      ],
    }),
  ]);

  return checks.some(Boolean);
};

const uploadBuffer = async ({
  buffer,
  originalName,
  mimeType,
  folder = 'general',
  resourceType = 'document',
  altText = '',
  uploadedBy = 'system',
}) => {
  if (!buffer || !buffer.length) {
    throw new Error('Uploaded file buffer is empty.');
  }

  if (resourceType === 'pdf' && !isPdfMagicBytes(buffer)) {
    throw new Error('Invalid PDF file signature. File contents do not match PDF specification.');
  }

  if (resourceType === 'image' && !isImageMagicBytes(buffer)) {
    throw new Error('Invalid image file signature. Only authentic JPG, PNG, or WEBP images are accepted.');
  }

  const normalizedFolder = normalizeFolder(folder);
  const ext = path.extname(originalName || '').toLowerCase() || (resourceType === 'pdf' ? '.pdf' : '');
  const safeBase = path
    .basename(originalName || 'file', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 50);
  const uniqueBase = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}-${safeBase}`;

  if (isCloudinaryConfigured()) {
    const cloudType = resourceType === 'image' ? 'image' : 'raw';
    const uploadOptions = {
      folder: `research-platform/${normalizedFolder}`,
      resource_type: cloudType,
      public_id: cloudType === 'raw' ? `${uniqueBase}${ext}` : uniqueBase,
      use_filename: false,
      unique_filename: false,
      access_mode: 'public',
    };

    if (cloudType === 'image') {
      uploadOptions.transformation = [{ quality: 'auto', fetch_format: 'auto' }];
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, res) => {
        if (error) return reject(new Error(`Cloudinary upload failed: ${error.message}`));
        return resolve(res);
      });
      stream.end(buffer);
    });

    await MediaAsset.create({
      originalName,
      url: result.secure_url,
      publicId: result.public_id,
      folder: normalizedFolder,
      storage: 'cloudinary',
      resourceType,
      cloudinaryResourceType: cloudType,
      mimeType,
      sizeBytes: buffer.length,
      altText,
      uploadedBy,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      storage: 'cloudinary',
      cloudinaryResourceType: cloudType,
    };
  }

  // Fallback only if Cloudinary credentials are absent (should not run when configured)
  if (resourceType === 'image') {
    throw new Error('Cloudinary credentials are not configured on the server.');
  }

  const targetDir = path.join(UPLOADS_ROOT, normalizedFolder);
  ensureDir(targetDir);
  const uniqueName = `${uniqueBase}${ext}`;
  const filePath = path.join(targetDir, uniqueName);
  fs.writeFileSync(filePath, buffer);

  const relativeUrl = `/uploads/${normalizedFolder}/${uniqueName}`;
  await MediaAsset.create({
    originalName,
    url: relativeUrl,
    publicId: `${normalizedFolder}/${uniqueName}`,
    folder: normalizedFolder,
    storage: 'local',
    resourceType,
    cloudinaryResourceType: 'raw',
    mimeType,
    sizeBytes: buffer.length,
    altText,
    uploadedBy,
  });

  return {
    url: relativeUrl,
    publicId: `${normalizedFolder}/${uniqueName}`,
    storage: 'local',
    cloudinaryResourceType: 'raw',
  };
};

const deleteStoredAsset = async ({
  url = '',
  publicId = '',
  storage = '',
  resourceType = '',
  cloudinaryResourceType = '',
  excludeModel = null,
  excludeId = null,
  force = false,
}) => {
  try {
    if (!publicId && !url) return { deleted: false };

    if (!force && publicId) {
      const stillReferenced = await isAssetReferencedElsewhere(publicId, excludeModel, excludeId);
      if (stillReferenced) {
        return { deleted: false, reason: 'still_referenced' };
      }
    }

    const isCloud =
      storage === 'cloudinary' ||
      (url && url.includes('res.cloudinary.com')) ||
      (publicId && publicId.startsWith('research-platform/') && isCloudinaryConfigured());

    if (isCloud && publicId && isCloudinaryConfigured()) {
      const inferredType =
        cloudinaryResourceType ||
        (resourceType === 'pdf' || resourceType === 'document' || url.includes('/raw/upload/')
          ? 'raw'
          : 'image');

      await cloudinary.uploader.destroy(publicId, {
        resource_type: inferredType,
        invalidate: true,
      });

      await MediaAsset.deleteMany({ publicId });
      return { deleted: true, storage: 'cloudinary' };
    }

    if (url && url.startsWith('/uploads/')) {
      const relative = url.replace(/^\/uploads\//, '');
      const fullPath = path.join(UPLOADS_ROOT, relative);
      if (fullPath.startsWith(UPLOADS_ROOT) && fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
      if (publicId) await MediaAsset.deleteMany({ publicId });
      return { deleted: true, storage: 'local' };
    }

    return { deleted: false };
  } catch (err) {
    console.error('Asset deletion warning:', err.message);
    return { deleted: false, error: err.message };
  }
};

const getSignedCloudinaryUrl = ({ publicId, url = '', resourceType = 'raw', format = 'pdf', attachment = false }) => {
  if (!publicId || !isCloudinaryConfigured()) {
    return url;
  }
  return cloudinary.utils.private_download_url(publicId, format, {
    resource_type: resourceType,
    type: 'upload',
    attachment,
    expires_at: Math.floor(Date.now() / 1000) + 300,
  });
};

module.exports = {
  ALLOWED_FOLDERS,
  normalizeFolder,
  uploadBuffer,
  deleteStoredAsset,
  isAssetReferencedElsewhere,
  getSignedCloudinaryUrl,
};
