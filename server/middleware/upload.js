const multer = require('multer');
const path = require('path');

const MAX_PDF_SIZE = 15 * 1024 * 1024; // 15MB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10MB

const isPdfMagicBytes = (buffer) => {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
};

const isImageMagicBytes = (buffer) => {
  if (!buffer || buffer.length < 4) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return true;
  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
};

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (file.mimetype === 'application/pdf' && ext === '.pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only valid PDF (.pdf) files are allowed for research papers.'));
    }
  },
});

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
    if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WEBP image files are permitted.'));
    }
  },
});

const submissionUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (file.fieldname === 'manuscriptPdf') {
      if (file.mimetype === 'application/pdf' && ext === '.pdf') {
        return cb(null, true);
      }
      return cb(new Error('Manuscript must be uploaded strictly as a PDF (.pdf) file.'));
    }

    const allowedDocExts = ['.pdf', '.doc', '.docx', '.txt'];
    const allowedDocMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    if (allowedDocExts.includes(ext) && allowedDocMimes.includes(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Supporting documents must be PDF, DOC, DOCX, or TXT files.'));
  },
});

const paperAssetUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (file.fieldname === 'pdf') {
      if (file.mimetype === 'application/pdf' && ext === '.pdf') {
        return cb(null, true);
      }
      return cb(new Error('Research paper file must be a PDF (.pdf).'));
    }
    if (file.fieldname === 'coverImage') {
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
      const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
      if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
        return cb(null, true);
      }
      return cb(new Error('Cover image must be JPG, PNG, or WEBP.'));
    }
    return cb(new Error('Unexpected upload field.'));
  },
});

module.exports = {
  MAX_DOC_SIZE,
  isPdfMagicBytes,
  isImageMagicBytes,
  pdfUpload,
  imageUpload,
  submissionUpload,
  paperAssetUpload,
};
