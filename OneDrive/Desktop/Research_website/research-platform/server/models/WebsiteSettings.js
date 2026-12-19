const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, default: 'General' },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true,
    },
    organizationName: {
      type: String,
      default: 'Meridian Press & Research Institute',
    },
    shortName: {
      type: String,
      default: 'MPRI',
    },
    tagline: {
      type: String,
      default: 'Advancing Knowledge Through Research and Innovation',
    },
    description: {
      type: String,
      default:
        'An international scholarly publishing organization dedicated to open scientific inquiry, rigorous editorial standards, and global academic collaboration.',
    },
    logoUrl: {
      type: String,
      default: '',
    },
    logoPublicId: {
      type: String,
      default: '',
    },
    email: {
      type: String,
      default: 'editorial@meridianresearch.org',
    },
    phone: {
      type: String,
      default: '+1 (617) 555-0194',
    },
    address: {
      type: String,
      default: '240 Scholarly Way, Suite 400, Cambridge, MA 02138, United States',
    },
    socialLinks: {
      twitter: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      orcid: { type: String, default: '' },
      googleScholar: { type: String, default: '' },
    },
    hero: {
      heading: {
        type: String,
        default: 'Advancing Knowledge Through Research and Innovation',
      },
      subheading: {
        type: String,
        default:
          'Meridian Press & Research Institute connects researchers, academic institutions, and practitioners by publishing rigorously reviewed scholarship across science, technology, medicine, and the humanities.',
      },
      primaryCtaText: { type: String, default: 'Explore Research' },
      secondaryCtaText: { type: String, default: 'Submit Your Paper' },
      bannerImageUrl: { type: String, default: '' },
      bannerImagePublicId: { type: String, default: '' },
    },
    gallery: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        caption: { type: String, default: '' },
        alt: { type: String, default: '' },
      },
    ],
    seo: {
      siteTitle: {
        type: String,
        default: 'Meridian Press & Research Institute | Academic Journals & Research Papers',
      },
      metaDescription: {
        type: String,
        default:
          'Explore scholarly research papers, academic journals, conferences, and editorial resources at Meridian Press & Research Institute.',
      },
      keywords: {
        type: String,
        default: 'academic journal, research papers, scholarly publishing, open access, call for papers',
      },
      canonicalBaseUrl: {
        type: String,
        default: 'http://localhost:5173',
      },
      ogImageUrl: {
        type: String,
        default: '',
      },
    },
    analytics: {
      visitorCount: { type: Number, default: 0 },
      countriesCountOverride: { type: Number, default: 0 },
    },
    footer: {
      description: {
        type: String,
        default:
          'An independent scholarly publishing and academic research institute supporting open-access knowledge dissemination worldwide.',
      },
      copyrightText: { type: String, default: '' },
      showSocialLinks: { type: Boolean, default: true },
      showContactInfo: { type: Boolean, default: true },
      publicationLinks: {
        type: [{ label: String, to: String }],
        default: [
          { label: 'Research Papers', to: '/research' },
          { label: 'Academic Journals', to: '/journals' },
          { label: 'Contributing Authors', to: '/authors' },
          { label: 'Editorial Board', to: '/editorial-board' },
          { label: 'Blogs & Perspectives', to: '/blogs' },
        ],
      },
      resourceLinks: {
        type: [{ label: String, to: String }],
        default: [
          { label: 'Submit Research Paper', to: '/submit' },
          { label: 'Track Submission', to: '/track-submission' },
          { label: 'Publication Guidelines', to: '/publication-guidelines' },
          { label: 'Research Ethics', to: '/research-ethics' },
          { label: 'Peer Review Policy', to: '/peer-review-policy' },
          { label: 'Publication Process', to: '/publication-process' },
        ],
      },
    },
    pages: {
      aboutUs: { type: String, default: '' },
      aboutPage: {
        heading: { type: String, default: 'About Meridian Press & Research Institute' },
        introduction: {
          type: String,
          default:
            'An independent international academic publishing institute advancing rigorous, reproducible scholarship across science, engineering, medicine, and the humanities.',
        },
        missionTitle: { type: String, default: 'Our Mission & Scholarly Mandate' },
        missionContent: {
          type: String,
          default:
            '<p>Meridian Press & Research Institute connects researchers, academic institutions, and practitioners worldwide by maintaining transparent manuscript evaluation workflows and open-access archival publications.</p>',
        },
        missionImageUrl: { type: String, default: '' },
        missionImagePublicId: { type: String, default: '' },
        visionTitle: { type: String, default: 'Vision & Institutional Objectives' },
        visionContent: {
          type: String,
          default:
            '<p>We aim to lower structural barriers to scientific exchange by coupling clean editorial oversight with permanent canonical research archives, structured citation exporters, and verifiable metadata standards.</p>',
        },
        coreValues: {
          type: [{ title: String, description: String }],
          default: [
            {
              title: 'Methodological Rigor',
              description: 'Every manuscript undergoes structured editorial screening for clarity, reproducibility, and source integrity.',
            },
            {
              title: 'Open Scholarly Access',
              description: 'Research findings remain freely readable online with instant APA, MLA, Chicago, BibTeX, and RIS exports.',
            },
            {
              title: 'Ethical Stewardship',
              description: 'Strict originality, authorship accountability, and conflict-of-interest disclosures guide every release.',
            },
          ],
        },
        focusAreas: {
          type: [{ title: String, description: String }],
          default: [
            { title: 'Artificial Intelligence & Computing', description: 'Interpretable models, distributed systems, and verified software architecture.' },
            { title: 'Biomedical & Environmental Sciences', description: 'Evidence-driven inquiry in clinical informatics, sustainability, and earth systems.' },
            { title: 'Economics, Policy & Society', description: 'Quantitative studies on institutional governance, education, and global development.' },
          ],
        },
        highlights: {
          type: [{ label: String, value: String }],
          default: [
            { label: 'Core Disciplines', value: '10+' },
            { label: 'Open Access', value: '100%' },
            { label: 'Citation Formats', value: '5 Standard Exports' },
            { label: 'Editorial Process', value: 'Multi-Stage Review' },
          ],
        },
        sections: [
          {
            title: { type: String, default: '' },
            content: { type: String, default: '' },
            imageUrl: { type: String, default: '' },
            imagePublicId: { type: String, default: '' },
            order: { type: Number, default: 0 },
          },
        ],
        showGallery: { type: Boolean, default: true },
      },
      publicationGuidelines: { type: String, default: '' },
      researchEthics: { type: String, default: '' },
      peerReviewPolicy: { type: String, default: '' },
      publicationProcess: { type: String, default: '' },
      privacyPolicy: { type: String, default: '' },
      termsAndConditions: { type: String, default: '' },
      faqs: [faqSchema],
    },
    aiAssistant: {
      enabled: { type: Boolean, default: true },
      allowPublicAccess: { type: Boolean, default: true },
      model: { type: String, default: 'gemini-4-hydrogen' },
      temperature: { type: Number, default: 0.4 },
      maxOutputTokens: { type: Number, default: 1400 },
      maxHistoryTurns: { type: Number, default: 12 },
      dailyPublicRequestCap: { type: Number, default: 250 },
      enabledTools: {
        type: [String],
        default: [
          'chat',
          'paper_qa',
          'summarize',
          'abstract_generator',
          'topic_suggestions',
          'literature_review',
          'keywords_generator',
          'writing_assistant',
          'citation_assistant',
          'methodology_guidance',
        ],
      },
      welcomeMessage: {
        type: String,
        default:
          'Welcome to the Meridian Press AI Research Assistant. Ask about published papers, summarize manuscripts, generate abstracts or keywords, explore research methodology, or format citations.',
      },
    },
    liveChat: {
      enabled: { type: Boolean, default: true },
      showOnAdminPages: { type: Boolean, default: false },
      saveChatsToDb: { type: Boolean, default: true },
      propertyId: { type: String, default: '6b25ec2111239f43c6c73c95' },
      widgetId: { type: String, default: '1ka624pcp' },
      widgetTitle: { type: String, default: 'Meridian Press Editorial Support' },
      webhookSecret: { type: String, default: '', select: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
