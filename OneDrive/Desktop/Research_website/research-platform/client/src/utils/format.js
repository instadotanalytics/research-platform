export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  });
};

export const decodeHtmlEntities = (str = '') => {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
};

export const stripHtml = (html = '') => {
  if (!html || typeof html !== 'string') return '';
  const withBreaks = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n');
  const stripped = decodeHtmlEntities(withBreaks.replace(/<[^>]*>/g, ' '));
  return stripped.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
};

export const htmlToPlainText = (val = '') => {
  if (!val || typeof val !== 'string') return '';
  if (!/<[a-z][\s\S]*>/i.test(val) && !/&(?:amp|lt|gt|quot|#39|#x27|nbsp);/i.test(val)) {
    return val;
  }
  return stripHtml(val);
};

export const truncateText = (text = '', maxLen = 180) => {
  const clean = stripHtml(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trim()}…`;
};

export const resolveAssetUrl = (url = '') => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const backendOrigin = import.meta.env.VITE_BACKEND_ORIGIN || '';
  return `${backendOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const optimizeCloudinaryUrl = (url = '', { width = 900 } = {}) => {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return resolveAssetUrl(url);
  }
  const [prefix, rest] = url.split('/image/upload/');
  if (!rest) return url;
  const cleanRest = rest.replace(/^[^/]*f_auto[^/]*\//, '');
  const transform = `f_auto,q_auto,c_limit,w_${width}`;
  return `${prefix}/image/upload/${transform}/${cleanRest}`;
};

export const buildCloudinarySrcSet = (url = '', widths = [400, 800, 1200]) => {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return undefined;
  }
  return widths.map((w) => `${optimizeCloudinaryUrl(url, { width: w })} ${w}w`).join(', ');
};
