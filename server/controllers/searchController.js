const ResearchPaper = require('../models/ResearchPaper');
const Blog = require('../models/Blog');
const Journal = require('../models/Journal');
const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const Author = require('../models/Author');
const EditorialMember = require('../models/EditorialMember');
const Category = require('../models/Category');
const WebsiteSettings = require('../models/WebsiteSettings');
const { cleanPlainText } = require('../utils/sanitize');

const escapeRx = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const stripTags = (html = '') =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const buildTokenFilter = (tokens, fields, extra = {}) => {
  if (!tokens.length) return extra;
  const andClauses = tokens.map((tok) => {
    const rx = new RegExp(escapeRx(tok), 'i');
    return { $or: fields.map((f) => ({ [f]: rx })) };
  });
  return { ...extra, $and: andClauses };
};

const STATIC_PLATFORM_PAGES = [
  {
    id: 'page-about',
    type: 'Page',
    title: 'About Us & Mission / Vision',
    subtitle: 'Institutional mandate, open-access philosophy, core values, and leadership.',
    url: '/about',
    keywords: 'about us mission vision values institute meridian press governance',
  },
  {
    id: 'page-ai',
    type: 'Page',
    title: 'AI Research Assistant',
    subtitle: 'Interactive Gemini AI workspace: summarizer, abstract, keywords, citation & paper Q&A.',
    url: '/ai-assistant',
    keywords: 'ai assistant gemini summarize abstract citation literature review methodology',
  },
  {
    id: 'page-submit',
    type: 'Page',
    title: 'Submit Research Paper',
    subtitle: 'Four-step manuscript submission portal for prospective authors.',
    url: '/submit',
    keywords: 'submit manuscript upload pdf author submission form portal',
  },
  {
    id: 'page-track',
    type: 'Page',
    title: 'Track Submission Status',
    subtitle: 'Verify real-time editorial progress using Submission ID and author email.',
    url: '/track-submission',
    keywords: 'track submission status id review progress feedback',
  },
  {
    id: 'page-guidelines',
    type: 'Page',
    title: 'Publication Guidelines',
    subtitle: 'Manuscript structure, formatting, authorship, and originality requirements.',
    url: '/publication-guidelines',
    keywords: 'publication guidelines format manuscript rules instructions authors',
  },
  {
    id: 'page-ethics',
    type: 'Page',
    title: 'Research Ethics Policy',
    subtitle: 'Standards for originality, plagiarism prevention, human safeguards, and conflicts.',
    url: '/research-ethics',
    keywords: 'research ethics integrity plagiarism conflicts disclosure',
  },
  {
    id: 'page-peer-review',
    type: 'Page',
    title: 'Peer Review Policy & Publication Process',
    subtitle: 'Four-stage editorial screening, revision cycles, and release controls.',
    url: '/peer-review-policy',
    keywords: 'peer review policy publication process editorial screening workflow',
  },
  {
    id: 'page-contact',
    type: 'Page',
    title: 'Contact Editorial Office',
    subtitle: 'Direct correspondence form, office address, telephone, and live chat support.',
    url: '/contact',
    keywords: 'contact email phone address editorial office support help',
  },
];

exports.globalSearch = async (req, res, next) => {
  try {
    const rawQ = cleanPlainText(req.query.q || '').trim().slice(0, 120);
    const typeFilter = cleanPlainText(req.query.type || 'all').toLowerCase();
    const isSuggest = req.query.mode === 'suggest';
    const perGroupLimit = isSuggest ? 4 : Math.min(25, Math.max(4, Number(req.query.limit) || 12));

    const tokens = rawQ.split(/\s+/).filter(Boolean).slice(0, 5);

    if (!tokens.length) {
      const [recentPapers, recentBlogs, recentAnnouncements, categories] = await Promise.all([
        ResearchPaper.find({ status: 'published' })
          .select('title slug authorName categoryName')
          .sort({ publicationDate: -1 })
          .limit(3)
          .lean(),
        Blog.find({ status: 'published' }).select('title slug category').sort({ publishedAt: -1 }).limit(2).lean(),
        Announcement.find({ isPublished: true }).select('title type').sort({ publishedAt: -1 }).limit(2).lean(),
        Category.find({ isActive: true }).select('name slug').sort({ order: 1 }).limit(6).lean(),
      ]);

      const starterSuggestions = [
        ...categories.map((c) => c.name),
        'Call for Papers',
        'Symposium',
        'Calibrated Ensembles',
        'Open Access',
      ].slice(0, 8);

      const starterItems = [
        ...recentPapers.map((p) => ({
          id: String(p._id),
          type: 'Research Paper',
          group: 'papers',
          title: p.title,
          subtitle: `${p.authorName} • ${p.categoryName}`,
          url: `/research/${p.slug}`,
        })),
        ...recentBlogs.map((b) => ({
          id: String(b._id),
          type: 'Blog Article',
          group: 'blogs',
          title: b.title,
          subtitle: b.category,
          url: `/blogs/${b.slug}`,
        })),
        ...recentAnnouncements.map((a) => ({
          id: String(a._id),
          type: 'Announcement',
          group: 'announcements',
          title: a.title,
          subtitle: a.type,
          url: '/announcements',
        })),
      ];

      return res.json({
        success: true,
        data: {
          query: '',
          total: starterItems.length,
          suggestions: starterSuggestions,
          counts: {},
          items: starterItems,
        },
      });
    }

    const want = (group) => typeFilter === 'all' || typeFilter === group;

    const [
      papers,
      blogs,
      journals,
      announcements,
      events,
      authors,
      editors,
      categories,
      settingsDoc,
    ] = await Promise.all([
      want('papers')
        ? ResearchPaper.find(
            buildTokenFilter(
              tokens,
              ['title', 'subtitle', 'abstract', 'authorName', 'coAuthors.name', 'categoryName', 'journalName', 'keywords', 'doi'],
              { status: 'published' }
            )
          )
            .select('title slug authorName categoryName journalName publicationDate keywords abstract coverImageUrl')
            .sort({ publicationDate: -1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('blogs')
        ? Blog.find(
            buildTokenFilter(
              tokens,
              ['title', 'excerpt', 'content', 'authorName', 'category', 'tags'],
              { status: 'published' }
            )
          )
            .select('title slug category authorName excerpt publishedAt tags featuredImageUrl')
            .sort({ publishedAt: -1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('journals')
        ? Journal.find(
            buildTokenFilter(
              tokens,
              ['name', 'abbreviation', 'description', 'researchScope', 'issn'],
              { isActive: true }
            )
          )
            .select('name slug abbreviation publicationFrequency description coverImageUrl')
            .sort({ name: 1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('announcements')
        ? Announcement.find(
            buildTokenFilter(tokens, ['title', 'summary', 'content', 'type'], { isPublished: true })
          )
            .select('title type summary publishedAt actionLink')
            .sort({ isPinned: -1, publishedAt: -1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('events')
        ? Event.find(
            buildTokenFilter(tokens, ['title', 'summary', 'description', 'eventType', 'location'])
          )
            .select('title eventType location startDate status summary')
            .sort({ startDate: -1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('authors')
        ? Author.find(
            buildTokenFilter(tokens, ['name', 'affiliation', 'country', 'bio', 'researchInterests'])
          )
            .select('name affiliation country researchInterests avatarUrl')
            .sort({ name: 1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('editorial')
        ? EditorialMember.find(
            buildTokenFilter(
              tokens,
              ['name', 'designation', 'qualification', 'institution', 'country', 'biography', 'researchInterests'],
              { isActive: true }
            )
          )
            .select('name designation institution country profileImageUrl')
            .sort({ order: 1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('categories')
        ? Category.find(buildTokenFilter(tokens, ['name', 'description'], { isActive: true }))
            .select('name slug description')
            .sort({ order: 1 })
            .limit(perGroupLimit)
            .lean()
        : [],
      want('faqs') || want('pages')
        ? WebsiteSettings.findOne({ key: 'primary' }).select('pages.faqs').lean()
        : null,
    ]);

    const matchAllTokens = (text) => {
      const hay = String(text || '').toLowerCase();
      return tokens.every((t) => hay.includes(t.toLowerCase()));
    };

    const matchedFaqs = want('faqs')
      ? (settingsDoc?.pages?.faqs || [])
          .filter((f) => matchAllTokens(`${f.question} ${f.answer} ${f.category || ''}`))
          .slice(0, perGroupLimit)
      : [];

    const matchedPages = want('pages')
      ? STATIC_PLATFORM_PAGES.filter((p) =>
          matchAllTokens(`${p.title} ${p.subtitle} ${p.keywords}`)
        ).slice(0, perGroupLimit)
      : [];

    const items = [
      ...papers.map((p) => ({
        id: String(p._id),
        type: 'Research Paper',
        group: 'papers',
        title: p.title,
        subtitle: `${p.authorName} • ${p.categoryName}${p.journalName ? ` • ${p.journalName}` : ''}`,
        snippet: stripTags(p.abstract).slice(0, 150),
        date: p.publicationDate,
        imageUrl: p.coverImageUrl || '',
        url: `/research/${p.slug}`,
      })),
      ...announcements.map((a) => ({
        id: String(a._id),
        type: 'Announcement',
        group: 'announcements',
        title: a.title,
        subtitle: a.type,
        snippet: stripTags(a.summary).slice(0, 150),
        date: a.publishedAt,
        url: a.actionLink || '/announcements',
      })),
      ...events.map((ev) => ({
        id: String(ev._id),
        type: 'Conference & Event',
        group: 'events',
        title: ev.title,
        subtitle: `${ev.eventType} • ${ev.location}`,
        snippet: stripTags(ev.summary).slice(0, 150),
        date: ev.startDate,
        url: '/events',
      })),
      ...blogs.map((b) => ({
        id: String(b._id),
        type: 'Blog Article',
        group: 'blogs',
        title: b.title,
        subtitle: `${b.category} • By ${b.authorName}`,
        snippet: stripTags(b.excerpt).slice(0, 150),
        date: b.publishedAt,
        imageUrl: b.featuredImageUrl || '',
        url: `/blogs/${b.slug}`,
      })),
      ...journals.map((j) => ({
        id: String(j._id),
        type: 'Journal',
        group: 'journals',
        title: j.name,
        subtitle: `${j.abbreviation} • ${j.publicationFrequency || 'Quarterly'}`,
        snippet: stripTags(j.description).slice(0, 150),
        imageUrl: j.coverImageUrl || '',
        url: `/journals/${j.slug}`,
      })),
      ...authors.map((a) => ({
        id: String(a._id),
        type: 'Author',
        group: 'authors',
        title: a.name,
        subtitle: `${a.affiliation || 'Research Contributor'}${a.country ? ` • ${a.country}` : ''}`,
        snippet: (a.researchInterests || []).join(', '),
        imageUrl: a.avatarUrl || '',
        url: `/authors`,
      })),
      ...editorialMembers(editors),
      ...categories.map((c) => ({
        id: String(c._id),
        type: 'Category',
        group: 'categories',
        title: c.name,
        subtitle: 'Research Discipline',
        snippet: stripTags(c.description).slice(0, 140),
        url: `/research?category=${encodeURIComponent(c.slug)}`,
      })),
      ...matchedFaqs.map((f, idx) => ({
        id: String(f._id || `faq-${idx}`),
        type: 'FAQ',
        group: 'faqs',
        title: f.question,
        subtitle: 'Frequently Asked Question',
        snippet: stripTags(f.answer).slice(0, 150),
        url: '/faqs',
      })),
      ...matchedPages.map((pg) => ({
        id: pg.id,
        type: 'Page',
        group: 'pages',
        title: pg.title,
        subtitle: 'Institutional Page',
        snippet: pg.subtitle,
        url: pg.url,
      })),
    ];

    // Build instant autocomplete query suggestions from matched MongoDB terms
    const suggestionSet = new Set();
    const qLower = rawQ.toLowerCase();
    const pushIfRelevant = (candidate) => {
      const clean = cleanPlainText(candidate || '').trim();
      if (!clean || clean.length < 3) return;
      if (clean.toLowerCase().includes(qLower) || tokens.some((t) => clean.toLowerCase().includes(t.toLowerCase()))) {
        suggestionSet.add(clean);
      }
    };

    categories.forEach((c) => suggestionSet.add(c.name));
    papers.forEach((p) => {
      pushIfRelevant(p.title);
      (p.keywords || []).forEach(pushIfRelevant);
      pushIfRelevant(p.authorName);
    });
    blogs.forEach((b) => {
      pushIfRelevant(b.title);
      (b.tags || []).forEach(pushIfRelevant);
    });
    announcements.forEach((a) => pushIfRelevant(a.title));
    events.forEach((ev) => pushIfRelevant(ev.title));
    journals.forEach((j) => {
      pushIfRelevant(j.name);
      pushIfRelevant(j.abbreviation);
    });

    const suggestions = [...suggestionSet].slice(0, 8);

    const counts = {
      all: items.length,
      papers: papers.length,
      announcements: announcements.length,
      events: events.length,
      blogs: blogs.length,
      journals: journals.length,
      authors: authors.length,
      editorial: editors.length,
      categories: categories.length,
      faqs: matchedFaqs.length,
      pages: matchedPages.length,
    };

    res.json({
      success: true,
      data: {
        query: rawQ,
        total: items.length,
        suggestions,
        counts,
        items: isSuggest ? items.slice(0, 14) : items,
      },
    });
  } catch (error) {
    next(error);
  }
};

function editorialMembers(editors) {
  return (editors || []).map((e) => ({
    id: String(e._id),
    type: 'Editorial Board',
    group: 'editorial',
    title: e.name,
    subtitle: `${e.designation} • ${e.institution || ''}`,
    snippet: e.country || '',
    imageUrl: e.profileImageUrl || '',
    url: '/editorial-board',
  }));
}
