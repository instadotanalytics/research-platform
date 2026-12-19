const sanitizeHtml = require('sanitize-html');

const cleanRichHtml = (dirty) => {
  if (!dirty || typeof dirty !== 'string') return '';
  return sanitizeHtml(dirty, {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'hr', 'blockquote', 'pre', 'code',
      'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'sub', 'sup',
      'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      '*': ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          rel: 'noopener noreferrer',
        },
      }),
    },
  });
};

const decodeBasicEntities = (str) =>
  str
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');

const cleanPlainText = (text) => {
  if (!text || typeof text !== 'string') return '';
  return decodeBasicEntities(sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} })).trim();
};

module.exports = {
  cleanRichHtml,
  cleanPlainText,
};
