const ResearchPaper = require('../models/ResearchPaper');
const Blog = require('../models/Blog');
const Journal = require('../models/Journal');
const WebsiteSettings = require('../models/WebsiteSettings');

const escapeXml = (str = '') =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const resolvePublicBaseUrl = (settings) => {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
  const configured = settings?.seo?.canonicalBaseUrl || '';
  if (isProd) {
    const cleanSetting = configured && !configured.includes('localhost') && !configured.includes('127.0.0.1') ? configured : '';
    return (process.env.SITE_URL || cleanSetting || 'https://research-platform-hn36.onrender.com').replace(/\/+$/, '');
  }
  return (configured || process.env.SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
};

exports.getSitemapXml = async (req, res, next) => {
  try {
    const settings = await WebsiteSettings.findOne({ key: 'primary' }).lean();
    const baseUrl = resolvePublicBaseUrl(settings);

    const [papers, blogs, journals] = await Promise.all([
      ResearchPaper.find({ status: 'published' }).select('slug updatedAt publicationDate').lean(),
      Blog.find({ status: 'published' }).select('slug updatedAt publishedAt').lean(),
      Journal.find({ isActive: true }).select('slug updatedAt').lean(),
    ]);

    const staticPaths = [
      { path: '/', priority: '1.0', changefreq: 'daily' },
      { path: '/research', priority: '0.9', changefreq: 'daily' },
      { path: '/journals', priority: '0.9', changefreq: 'weekly' },
      { path: '/submit', priority: '0.8', changefreq: 'monthly' },
      { path: '/track-submission', priority: '0.6', changefreq: 'monthly' },
      { path: '/authors', priority: '0.7', changefreq: 'weekly' },
      { path: '/editorial-board', priority: '0.7', changefreq: 'monthly' },
      { path: '/blogs', priority: '0.8', changefreq: 'weekly' },
      { path: '/announcements', priority: '0.7', changefreq: 'weekly' },
      { path: '/events', priority: '0.7', changefreq: 'weekly' },
      { path: '/about', priority: '0.6', changefreq: 'monthly' },
      { path: '/publication-guidelines', priority: '0.6', changefreq: 'monthly' },
      { path: '/research-ethics', priority: '0.6', changefreq: 'monthly' },
      { path: '/peer-review-policy', priority: '0.6', changefreq: 'monthly' },
      { path: '/publication-process', priority: '0.6', changefreq: 'monthly' },
      { path: '/faqs', priority: '0.5', changefreq: 'monthly' },
      { path: '/contact', priority: '0.6', changefreq: 'monthly' },
      { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
      { path: '/terms', priority: '0.3', changefreq: 'yearly' },
    ];

    const urls = [
      ...staticPaths.map(
        (u) => `  <url>
    <loc>${escapeXml(baseUrl + u.path)}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
      ),
      ...papers.map(
        (p) => `  <url>
    <loc>${escapeXml(`${baseUrl}/research/${p.slug}`)}</loc>
    <lastmod>${new Date(p.updatedAt || p.publicationDate).toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>`
      ),
      ...journals.map(
        (j) => `  <url>
    <loc>${escapeXml(`${baseUrl}/journals/${j.slug}`)}</loc>
    <lastmod>${new Date(j.updatedAt).toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
      ),
      ...blogs.map(
        (b) => `  <url>
    <loc>${escapeXml(`${baseUrl}/blogs/${b.slug}`)}</loc>
    <lastmod>${new Date(b.updatedAt || b.publishedAt).toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`
      ),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    next(error);
  }
};

exports.getRobotsTxt = async (req, res, next) => {
  try {
    const settings = await WebsiteSettings.findOne({ key: 'primary' }).lean();
    const baseUrl = resolvePublicBaseUrl(settings);
    const txt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/admin/

Sitemap: ${baseUrl}/sitemap.xml
`;
    res.header('Content-Type', 'text/plain');
    res.send(txt);
  } catch (error) {
    next(error);
  }
};
