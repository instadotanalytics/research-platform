const slugify = require('slugify');

const generateUniqueSlug = async (Model, text, excludeId = null) => {
  const base = slugify(text || 'item', {
    lower: true,
    strict: true,
    trim: true,
  }) || 'item';

  let candidate = base;
  let counter = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Model.findOne(query).select('_id').lean();
    if (!existing) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
};

const generateSubmissionCode = () => {
  const year = new Date().getFullYear();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `MPRI-${year}-${randomPart}`;
};

module.exports = {
  generateUniqueSlug,
  generateSubmissionCode,
};
