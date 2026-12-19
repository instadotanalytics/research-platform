require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const Category = require('../models/Category');
const EditorialMember = require('../models/EditorialMember');
const Journal = require('../models/Journal');
const Author = require('../models/Author');
const ResearchPaper = require('../models/ResearchPaper');
const Blog = require('../models/Blog');
const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const WebsiteSettings = require('../models/WebsiteSettings');
const PaperSubmission = require('../models/PaperSubmission');

// Creates a valid minimal PDF file so demo PDF viewer and downloads work cleanly
const createMinimalPdf = (filePath, title, author) => {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const safeTitle = title.replace(/[()\\]/g, '').slice(0, 75);
  const safeAuthor = author.replace(/[()\\]/g, '').slice(0, 60);

  const streamContent = [
    'BT',
    '/F1 16 Tf',
    '50 750 Td',
    `(Meridian Press & Research Institute - Demonstration Manuscript) Tj`,
    '/F1 14 Tf',
    '0 -35 Td',
    `(${safeTitle}) Tj`,
    '/F1 11 Tf',
    '0 -25 Td',
    `(Author: ${safeAuthor}) Tj`,
    '0 -25 Td',
    `(This demonstration PDF is provided for platform verification and preview.) Tj`,
    '0 -18 Td',
    `(Replace with full typeset research PDFs from the Admin Dashboard.) Tj`,
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, 'utf8')} >> stream\n${streamContent}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${obj}\n`;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  fs.writeFileSync(filePath, pdf, 'utf8');
};

const seedDemo = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/meridian_research_platform');
  console.log('Connected to MongoDB for demonstration seeding...');

  // 1. Seed 10 requested categories
  const categoryList = [
    { name: 'Computer Science', slug: 'computer-science', icon: 'Cpu', order: 1, description: 'Algorithms, distributed systems, cybersecurity, and software architecture.' },
    { name: 'Artificial Intelligence', slug: 'artificial-intelligence', icon: 'Brain', order: 2, description: 'Machine learning, natural language processing, computer vision, and foundation models.' },
    { name: 'Engineering', slug: 'engineering', icon: 'Cog', order: 3, description: 'Civil, mechanical, electrical, aerospace, and sustainable infrastructure engineering.' },
    { name: 'Medical Science', slug: 'medical-science', icon: 'Stethoscope', order: 4, description: 'Clinical studies, biomedical informatics, public health, and translational medicine.' },
    { name: 'Management', slug: 'management', icon: 'Briefcase', order: 5, description: 'Organizational strategy, operations research, and leadership governance.' },
    { name: 'Social Science', slug: 'social-science', icon: 'Users', order: 6, description: 'Sociology, public policy, behavioral studies, and urban demographics.' },
    { name: 'Education', slug: 'education', icon: 'GraduationCap', order: 7, description: 'Pedagogy, curriculum design, educational technology, and learning analytics.' },
    { name: 'Economics', slug: 'economics', icon: 'TrendingUp', order: 8, description: 'Macroeconomics, econometrics, development policy, and financial systems.' },
    { name: 'Environmental Science', slug: 'environmental-science', icon: 'Leaf', order: 9, description: 'Climate modeling, renewable energy systems, ecology, and resource conservation.' },
    { name: 'Other Research Areas', slug: 'other-research-areas', icon: 'Compass', order: 10, description: 'Interdisciplinary humanities, law, philosophy of science, and emerging fields.' },
  ];

  const categories = {};
  for (const cat of categoryList) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
    categories[cat.slug] = doc;
  }

  // 2. Seed Editorial Board Members (if empty)
  let editorialMembers = await EditorialMember.find();
  if (editorialMembers.length === 0) {
    editorialMembers = await EditorialMember.insertMany([
      {
        name: 'Prof. Henrik Lindholm',
        designation: 'Editor-in-Chief',
        qualification: 'Ph.D. in Computer Science, ETH Zurich',
        institution: 'Nordic Institute of Computational Sciences',
        country: 'Sweden',
        biography: 'Professor Lindholm specializes in verifiable distributed algorithms and scholarly publishing infrastructure with over two decades of editorial leadership.',
        researchInterests: ['Distributed Systems', 'Formal Verification', 'Open Science'],
        order: 1,
        isActive: true,
      },
      {
        name: 'Dr. Amara Okafor',
        designation: 'Senior Associate Editor (Medical & Life Sciences)',
        qualification: 'M.D., Ph.D. in Epidemiology, University of Oxford',
        institution: 'West African Center for Clinical Research',
        country: 'Nigeria',
        biography: 'Dr. Okafor leads translational public health trials and directs ethical methodology oversight for clinical manuscripts.',
        researchInterests: ['Epidemiology', 'Health Informatics', 'Clinical Ethics'],
        order: 2,
        isActive: true,
      },
      {
        name: 'Prof. Mei-Ling Zhou',
        designation: 'Associate Editor (Artificial Intelligence & Data)',
        qualification: 'Ph.D. in Electrical Engineering, Stanford University',
        institution: 'Pacific Technology University',
        country: 'Singapore',
        biography: 'Her research focuses on interpretable clinical decision models and trustworthy machine learning benchmarks.',
        researchInterests: ['Interpretable AI', 'Medical Imaging', 'Statistical Learning'],
        order: 3,
        isActive: true,
      },
      {
        name: 'Dr. Rafael Mendoza',
        designation: 'Associate Editor (Environmental & Economic Policy)',
        qualification: 'Ph.D. in Environmental Economics, LSE',
        institution: 'Andean Sustainability Consortium',
        country: 'Chile',
        biography: 'Dr. Mendoza investigates carbon pricing mechanisms, water resource resilience, and sustainable urban transitions.',
        researchInterests: ['Climate Economics', 'Energy Policy', 'Water Governance'],
        order: 4,
        isActive: true,
      },
    ]);
  }

  // 3. Seed Journals (if empty)
  let journals = await Journal.find();
  if (journals.length === 0) {
    journals = await Journal.insertMany([
      {
        name: 'Meridian Journal of Computing & Artificial Intelligence',
        slug: 'meridian-journal-computing-ai',
        abbreviation: 'MJCAI',
        issn: '2994-1102',
        description: 'Publishes foundational and applied scholarship in computer science, machine intelligence, verifiable software systems, and human-centered computing.',
        researchScope: 'Theoretical computer science, foundation models, algorithmic fairness, security engineering, and scalable data architectures.',
        publicationFrequency: 'Quarterly',
        editorialBoard: [editorialMembers[0]._id, editorialMembers[2]._id],
        guidelines: '<p>Manuscripts should adhere to clear reproducibility standards, include structured abstracts (150–250 words), and disclose dataset provenance.</p>',
        volumes: [
          {
            volumeNumber: 'Vol. 4',
            year: 2026,
            issues: [
              { issueNumber: 'Issue 1', title: 'Trustworthy & Verifiable Systems', publishedAt: new Date('2026-03-15') },
              { issueNumber: 'Issue 2', title: 'Applied Machine Intelligence', publishedAt: new Date('2026-06-20') },
            ],
          },
        ],
        isActive: true,
      },
      {
        name: 'Meridian Review of Medical & Environmental Sciences',
        slug: 'meridian-review-medical-environmental',
        abbreviation: 'MRMES',
        issn: '2994-2249',
        description: 'An interdisciplinary journal examining clinical public health, environmental resilience, biomedical diagnostics, and sustainable ecosystems.',
        researchScope: 'Translational medicine, epidemiology, climate-health intersections, sustainable engineering, and ecological policy.',
        publicationFrequency: 'Biannual',
        editorialBoard: [editorialMembers[1]._id, editorialMembers[3]._id],
        guidelines: '<p>Studies involving human participants must include institutional ethics board approval statements and conflict-of-interest disclosures.</p>',
        volumes: [
          {
            volumeNumber: 'Vol. 3',
            year: 2026,
            issues: [{ issueNumber: 'Issue 1', title: 'Global Health & Climate Resilience', publishedAt: new Date('2026-04-10') }],
          },
        ],
        isActive: true,
      },
      {
        name: 'Meridian Annals of Economics, Management & Society',
        slug: 'meridian-annals-economics-management',
        abbreviation: 'MAEMS',
        issn: '2994-3385',
        description: 'Dedicated to empirical economics, organizational governance, higher education pedagogy, and quantitative social research.',
        researchScope: 'Econometric modeling, institutional governance, innovation management, education policy, and socio-economic development.',
        publicationFrequency: 'Quarterly',
        editorialBoard: [editorialMembers[3]._id],
        guidelines: '<p>Authors are encouraged to share empirical methodology appendices and robust sensitivity analyses.</p>',
        volumes: [
          {
            volumeNumber: 'Vol. 2',
            year: 2026,
            issues: [{ issueNumber: 'Issue 1', title: 'Institutional Resilience & Policy', publishedAt: new Date('2026-02-28') }],
          },
        ],
        isActive: true,
      },
    ]);
  }

  // 4. Seed Authors (if empty)
  if ((await Author.countDocuments()) === 0) {
    await Author.insertMany([
      {
        name: 'Dr. Elena Rostova',
        slug: 'elena-rostova',
        affiliation: 'Institute for Clinical Informatics, Munich',
        country: 'Germany',
        orcid: '0000-0002-1825-0097',
        bio: 'Researcher focusing on interpretable diagnostic pipelines and clinical decision support.',
        researchInterests: ['Clinical AI', 'Biomedical Informatics'],
        isFeatured: true,
      },
      {
        name: 'Prof. Arvind Subramanian',
        slug: 'arvind-subramanian',
        affiliation: 'Center for Sustainable Grids, Bengaluru',
        country: 'India',
        orcid: '0000-0003-4192-7721',
        bio: 'Investigates microgrid optimization and renewable energy storage scheduling.',
        researchInterests: ['Smart Grids', 'Optimization', 'Clean Energy'],
        isFeatured: true,
      },
      {
        name: 'Dr. Claire Beaumont',
        slug: 'claire-beaumont',
        affiliation: 'Sorbonne Center for Quantitative Economics',
        country: 'France',
        orcid: '0000-0001-9044-3318',
        bio: 'Economist studying digital labor markets and cross-border productivity dynamics.',
        researchInterests: ['Labor Economics', 'Productivity', 'Econometrics'],
        isFeatured: true,
      },
      {
        name: 'Dr. Kenji Takahashi',
        slug: 'kenji-takahashi',
        affiliation: 'Kyoto Robotics & Systems Laboratory',
        country: 'Japan',
        orcid: '0000-0002-7731-1180',
        bio: 'Works on fault-tolerant autonomous systems and industrial inspection robotics.',
        researchInterests: ['Autonomous Systems', 'Control Engineering'],
        isFeatured: false,
      },
    ]);
  }

  // 5. Seed Demo Research Papers (if empty)
  if ((await ResearchPaper.countDocuments()) === 0) {
    const demoPapers = [
      {
        title: 'Calibrated Uncertainty Estimation in Multi-Center Clinical Triage Models',
        slug: 'calibrated-uncertainty-estimation-clinical-triage',
        subtitle: 'A Demonstration Study on Cross-Hospital Calibration and Interpretability',
        abstract:
          'Clinical decision-support models often degrade when deployed across hospitals with differing patient demographics and instrumentation protocols. This demonstration study evaluates post-hoc temperature scaling and conformal prediction envelopes across synthetic multi-center triage cohorts, illustrating how calibrated abstention thresholds reduce high-confidence misclassifications while preserving clinician oversight.',
        fullDescription:
          '<h2>1. Introduction</h2><p>Automated triage assistance has emerged as an active research area in biomedical informatics. However, deployment reliability requires rigorous uncertainty quantification rather than raw predictive accuracy alone.</p><h2>2. Methodology</h2><p>We evaluate three calibration regimes—temperature scaling, isotonic regression, and split-conformal prediction—across four simulated hospital sites under controlled covariate shift.</p><h2>3. Key Findings</h2><p>Conformal prediction intervals maintained empirical coverage within 1.2% of target confidence levels while flagging ambiguous cases for immediate specialist review.</p>',
        authorName: 'Dr. Elena Rostova',
        coAuthors: [{ name: 'Prof. Mei-Ling Zhou', affiliation: 'Pacific Technology University' }],
        authorAffiliation: 'Institute for Clinical Informatics, Munich',
        authorCountry: 'Germany',
        category: categories['artificial-intelligence']._id,
        categoryName: categories['artificial-intelligence'].name,
        keywords: ['Uncertainty Quantification', 'Clinical Triage', 'Conformal Prediction', 'Medical AI'],
        publicationDate: new Date('2026-05-12'),
        journal: journals[0]._id,
        journalName: journals[0].name,
        volume: 'Vol. 4',
        issue: 'Issue 2',
        pageNumbers: '112–128',
        issn: journals[0].issn,
        references: [
          'Guo, C., Pleiss, G., Sun, Y., & Weinberger, K. Q. (2017). On calibration of modern neural networks. ICML.',
          'Angelopoulos, A. N., & Bates, S. (2023). Conformal prediction: A gentle introduction. Foundations and Trends in Machine Learning.',
        ],
        status: 'published',
        isFeatured: true,
        viewsCount: 428,
        downloadsCount: 164,
      },
      {
        title: 'Decentralized Microgrid Dispatch Under Stochastic Solar and Load Variability',
        slug: 'decentralized-microgrid-dispatch-stochastic-solar',
        subtitle: 'Demonstration Formulation Using Distributed Convex Optimization',
        abstract:
          'Increasing penetration of distributed photovoltaic generation introduces rapid voltage and frequency fluctuations in regional distribution feeders. This paper formulates a decentralized alternating direction method of multipliers (ADMM) dispatch architecture that coordinates battery storage and flexible demand without centralizing sensitive consumer load profiles.',
        fullDescription:
          '<h2>1. Problem Formulation</h2><p>Regional distribution operators require scalable scheduling protocols capable of operating under intermittent irradiance forecasts.</p><h2>2. Distributed Architecture</h2><p>By decomposing feeder constraints into neighborhood subproblems, nodes exchange only dual boundary prices rather than raw consumption telemetry.</p>',
        authorName: 'Prof. Arvind Subramanian',
        coAuthors: [{ name: 'Dr. Kenji Takahashi', affiliation: 'Kyoto Robotics & Systems Laboratory' }],
        authorAffiliation: 'Center for Sustainable Grids, Bengaluru',
        authorCountry: 'India',
        category: categories['engineering']._id,
        categoryName: categories['engineering'].name,
        keywords: ['Microgrids', 'ADMM', 'Renewable Integration', 'Power Systems'],
        publicationDate: new Date('2026-04-22'),
        journal: journals[1]._id,
        journalName: journals[1].name,
        volume: 'Vol. 3',
        issue: 'Issue 1',
        pageNumbers: '45–63',
        issn: journals[1].issn,
        references: [
          'Boyd, S., Parikh, N., Chu, E., Peleato, B., & Eckstein, J. (2011). Distributed optimization and statistical learning via ADMM.',
        ],
        status: 'published',
        isFeatured: true,
        viewsCount: 315,
        downloadsCount: 118,
      },
      {
        title: 'Cross-Border Remote Collaboration and Regional Productivity Dynamics',
        slug: 'cross-border-remote-collaboration-productivity',
        subtitle: 'Empirical Evidence from Knowledge-Intensive Service Sectors',
        abstract:
          'Hybrid and distributed work arrangements have reshaped talent allocation across metropolitan and secondary cities. Utilizing firm-level panel records, this demonstration article examines how asynchronous coordination tooling and timezone overlap jointly affect project turnaround times and wage dispersion in knowledge-intensive service industries.',
        fullDescription:
          '<h2>1. Context</h2><p>Distributed knowledge teams face a persistent trade-off between wider talent access and synchronous coordination overhead.</p><h2>2. Empirical Specification</h2><p>Using difference-in-differences estimates across 14 regional labor markets, we isolate the role of overlapping working hours.</p>',
        authorName: 'Dr. Claire Beaumont',
        coAuthors: [],
        authorAffiliation: 'Sorbonne Center for Quantitative Economics',
        authorCountry: 'France',
        category: categories['economics']._id,
        categoryName: categories['economics'].name,
        keywords: ['Remote Work', 'Labor Productivity', 'Regional Economics', 'Panel Econometrics'],
        publicationDate: new Date('2026-03-08'),
        journal: journals[2]._id,
        journalName: journals[2].name,
        volume: 'Vol. 2',
        issue: 'Issue 1',
        pageNumbers: '18–39',
        issn: journals[2].issn,
        references: [
          'Bloom, N., Han, R., & Liang, J. (2024). Hybrid working from home improves retention without damaging performance. Nature.',
        ],
        status: 'published',
        isFeatured: true,
        viewsCount: 289,
        downloadsCount: 92,
      },
      {
        title: 'Urban Heat Island Mitigation Through Permeable Pavements and Canopy Corridors',
        slug: 'urban-heat-island-mitigation-permeable-pavements',
        subtitle: 'A Multi-Season Microclimate Simulation Analysis',
        abstract:
          'Dense urban street canyons experience elevated nocturnal surface temperatures that intensify summer cooling demand and heat-related morbidity. This environmental science demonstration paper models coupled evapotranspiration and albedo interventions across four temperate urban districts.',
        fullDescription:
          '<h2>1. Overview</h2><p>Targeted green-blue infrastructure offers measurable reductions in pedestrian-level thermal stress when aligned with prevailing wind corridors.</p>',
        authorName: 'Dr. Rafael Mendoza',
        coAuthors: [],
        authorAffiliation: 'Andean Sustainability Consortium',
        authorCountry: 'Chile',
        category: categories['environmental-science']._id,
        categoryName: categories['environmental-science'].name,
        keywords: ['Urban Heat Island', 'Green Infrastructure', 'Microclimate', 'Climate Adaptation'],
        publicationDate: new Date('2026-02-14'),
        journal: journals[1]._id,
        journalName: journals[1].name,
        volume: 'Vol. 3',
        issue: 'Issue 1',
        pageNumbers: '70–88',
        issn: journals[1].issn,
        references: [
          'Oke, T. R., Mills, G., Christen, A., & Voogt, J. A. (2017). Urban Climates. Cambridge University Press.',
        ],
        status: 'published',
        isFeatured: false,
        viewsCount: 196,
        downloadsCount: 74,
      },
    ];

    for (const p of demoPapers) {
      const fileName = `${p.slug}.pdf`;
      const absPath = path.join(__dirname, '..', 'uploads', 'papers', fileName);
      createMinimalPdf(absPath, p.title, p.authorName);
      await ResearchPaper.create({
        ...p,
        pdfUrl: `/uploads/papers/${fileName}`,
      });
    }
  }

  // 6. Seed Blogs (if empty)
  if ((await Blog.countDocuments()) === 0) {
    await Blog.insertMany([
      {
        title: 'Structuring Reproducible Computational Appendices for Journal Submissions',
        slug: 'structuring-reproducible-computational-appendices',
        excerpt: 'Practical guidance for researchers preparing code, data dictionaries, and environment manifests alongside empirical manuscripts.',
        content:
          '<p>Reproducibility begins long before final publication. Clear documentation of software dependencies, random seeds, and preprocessing scripts accelerates editorial verification and strengthens long-term scholarly impact.</p><h3>Recommended Checklist</h3><ul><li>Provide a pinned dependency manifest (requirements.txt or environment.yml).</li><li>Separate raw synthetic or anonymized data schemas from derived analysis tables.</li><li>Include explicit instructions to regenerate figures and summary metrics.</li></ul>',
        category: 'Research Methodology',
        tags: ['Reproducibility', 'Open Science', 'Manuscript Prep'],
        authorName: 'Meridian Editorial Office',
        status: 'published',
        publishedAt: new Date('2026-05-01'),
        viewsCount: 142,
      },
      {
        title: 'Writing Effective Abstracts: Clarity, Precision, and Structural Balance',
        slug: 'writing-effective-abstracts-clarity-precision',
        excerpt: 'How a 200-word structured abstract communicates research significance to interdisciplinary editors and readers.',
        content:
          '<p>An abstract serves as the primary discovery interface for your scholarship. Whether read by a specialist reviewer or an automated catalog index, strong abstracts state the problem context, methodology, quantitative findings, and limitation boundaries concisely.</p><p>Avoid vague generalizations and ensure key terminology matches standard discipline descriptors.</p>',
        category: 'Author Resources',
        tags: ['Academic Writing', 'Abstracts', 'Publishing Guide'],
        authorName: 'Prof. Henrik Lindholm',
        status: 'published',
        publishedAt: new Date('2026-04-18'),
        viewsCount: 210,
      },
      {
        title: 'Ethical Considerations in Secondary Clinical and Behavioral Datasets',
        slug: 'ethical-considerations-secondary-datasets',
        excerpt: 'Navigating consent scope, re-identification risks, and transparent institutional oversight in data-driven research.',
        content:
          '<p>Even when analyzing previously collected datasets, researchers bear responsibility for verifying institutional approval scope and guarding against indirect re-identification through linkage across public attributes.</p>',
        category: 'Research Ethics',
        tags: ['Ethics', 'Data Governance', 'Clinical Research'],
        authorName: 'Dr. Amara Okafor',
        status: 'published',
        publishedAt: new Date('2026-03-29'),
        viewsCount: 168,
      },
    ]);
  }

  // 7. Seed Announcements (if empty)
  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.insertMany([
      {
        title: 'Call for Papers: Special Issue on Trustworthy AI & Verification Systems',
        slug: 'call-for-papers-trustworthy-ai-verification',
        summary: 'Meridian Journal of Computing & Artificial Intelligence invites original research manuscripts on verifiable ML, safety benchmarks, and formal methods.',
        content:
          '<p>We welcome submissions addressing formal robustness guarantees, calibration under distribution shift, and transparent model auditing in high-stakes domains.</p><p>Submit manuscripts directly through our online submission portal and select <strong>MJCAI</strong> as your preferred journal.</p>',
        type: 'Call for Papers',
        actionLink: '/submit',
        isPinned: true,
        isPublished: true,
        publishedAt: new Date('2026-05-10'),
      },
      {
        title: 'Updated Manuscript Formatting & Citation Guidelines (2026 Edition)',
        slug: 'updated-manuscript-formatting-guidelines-2026',
        summary: 'Authors are advised to review our streamlined PDF submission standards and structured declaration requirements.',
        content:
          '<p>Effective immediately, initial manuscript submissions require a clean PDF document alongside complete co-author affiliations and originality declarations.</p>',
        type: 'Policy Update',
        actionLink: '/publication-guidelines',
        isPinned: false,
        isPublished: true,
        publishedAt: new Date('2026-04-02'),
      },
    ]);
  }

  // 8. Seed Events (if empty)
  if ((await Event.countDocuments()) === 0) {
    await Event.insertMany([
      {
        title: 'International Symposium on Applied Computing & Open Scholarship 2026',
        slug: 'international-symposium-applied-computing-2026',
        eventType: 'Symposium',
        summary: 'Annual interdisciplinary gathering featuring keynote lectures, paper workshops, and editorial methodology panels.',
        description:
          '<p>Join researchers, journal editors, and policy analysts for two days of scholarly exchange covering trustworthy computing, open-access infrastructure, and cross-disciplinary research methods.</p>',
        startDate: new Date('2026-09-18T09:00:00Z'),
        endDate: new Date('2026-09-19T17:00:00Z'),
        location: 'Cambridge, MA & Live Virtual Stream',
        isVirtual: true,
        registrationUrl: '/contact',
        status: 'Upcoming',
        isPublished: true,
      },
      {
        title: 'Editorial Workshop: Statistical Rigor & Reproducibility in Empirical Studies',
        slug: 'editorial-workshop-statistical-rigor-2026',
        eventType: 'Workshop',
        summary: 'Interactive half-day training session for early-career researchers preparing manuscripts for international journals.',
        description:
          '<p>Led by members of the Meridian Editorial Board, this workshop walks participants through study pre-registration, power analysis, and transparent reporting tables.</p>',
        startDate: new Date('2026-07-24T13:00:00Z'),
        endDate: new Date('2026-07-24T16:30:00Z'),
        location: 'Online Webinar',
        isVirtual: true,
        registrationUrl: '/contact',
        status: 'Upcoming',
        isPublished: true,
      },
    ]);
  }

  // 9. Seed WebsiteSettings with default policies & FAQs
  await WebsiteSettings.findOneAndUpdate(
    { key: 'primary' },
    {
      $setOnInsert: {
        key: 'primary',
        organizationName: 'Meridian Press & Research Institute',
        shortName: 'MPRI',
        tagline: 'Advancing Knowledge Through Research and Innovation',
        description:
          'An independent international scholarly publishing organization committed to editorial integrity, open academic dissemination, and interdisciplinary collaboration.',
        email: 'editorial@meridianresearch.org',
        phone: '+1 (617) 555-0194',
        address: '240 Scholarly Way, Suite 400, Cambridge, MA 02138, United States',
        pages: {
          aboutUs:
            '<h2>Our Mission & Scholarly Mandate</h2><p>Meridian Press & Research Institute (MPRI) was established to provide researchers, academic institutions, and practitioners with a transparent, modern, and trustworthy publishing home. We uphold high standards of editorial rigor, methodological clarity, and accessible scholarly dissemination.</p><h3>Editorial Principles</h3><p>Every manuscript submitted to our journals undergoes careful editorial screening and structured evaluation prior to publication. We publish research only after formal editorial approval, ensuring clear provenance, accurate metadata, and permanent digital accessibility.</p>',
          publicationGuidelines:
            '<h2>Manuscript Preparation & Submission Standards</h2><p>Authors submitting to Meridian Press & Research Institute must ensure that manuscripts represent original, unpublished scholarship.</p><ul><li><strong>File Format:</strong> Submit the primary manuscript strictly as a clean, readable PDF (maximum 15 MB).</li><li><strong>Structure:</strong> Include a concise title, structured abstract (150–300 words), 4–6 keywords, clear section headings, methodology, findings, and complete references.</li><li><strong>Authorship:</strong> List all contributing authors with accurate institutional affiliations. Corresponding author contact details must be valid for editorial correspondence.</li><li><strong>Declarations:</strong> All submissions require explicit confirmation of originality, copyright compliance, ethical adherence, and exclusive submission status.</li></ul>',
          researchEthics:
            '<h2>Research Integrity & Publication Ethics</h2><p>Meridian Press & Research Institute adheres to established international standards of publication ethics across all disciplines.</p><ul><li><strong>Originality & Plagiarism:</strong> Manuscripts must be original work. All prior sources, datasets, and quotations must be properly cited.</li><li><strong>Data Integrity:</strong> Fabrication, falsification, or selective manipulation of experimental or empirical data is strictly prohibited.</li><li><strong>Human & Animal Studies:</strong> Research involving human participants or clinical records must include appropriate institutional ethics committee approval and informed consent statements.</li><li><strong>Conflicts of Interest:</strong> Authors must disclose all financial or institutional relationships that could be construed as influencing the research findings.</li></ul>',
          peerReviewPolicy:
            '<h2>Editorial Evaluation & Review Policy</h2><p>All manuscripts submitted through the public portal enter our structured editorial queue as <em>Pending Review</em>. No manuscript is automatically published upon submission.</p><ol><li><strong>Initial Editorial Check:</strong> The editorial office verifies scope alignment, formatting completeness, and ethical declarations.</li><li><strong>Subject-Matter Evaluation:</strong> Manuscripts passing initial screening transition to <em>Under Review</em> for substantive assessment of methodology, clarity, and scholarly contribution.</li><li><strong>Editorial Decision:</strong> Editors may issue a decision of <em>Revision Required</em>, <em>Accepted</em>, or <em>Rejected</em>, accompanied by constructive feedback.</li><li><strong>Final Publication:</strong> Only manuscripts formally accepted and explicitly approved by an authorized editor are published to the public catalog.</li></ol>',
          publicationProcess:
            '<h2>End-to-End Publication Workflow</h2><p>From initial manuscript upload to final public release, every stage is trackable online via your Submission ID and registered email address.</p><ol><li><strong>Step 1 — Online Submission:</strong> Complete the four-step submission form and receive a unique Submission ID (e.g., MPRI-2026-XXXXXX).</li><li><strong>Step 2 — Editorial Screening:</strong> Scope, formatting, and originality declarations are verified by the editorial desk.</li><li><strong>Step 3 — Substantive Review:</strong> The manuscript is evaluated for methodological soundness and academic rigor.</li><li><strong>Step 4 — Revision & Acceptance:</strong> Authors address feedback if revisions are requested prior to formal acceptance.</li><li><strong>Step 5 — Metadata Finalization & Publication:</strong> Upon editorial sign-off, the paper receives its canonical SEO URL, citation records, and public PDF access.</li></ol>',
          privacyPolicy:
            '<h2>Privacy & Data Protection Policy</h2><p>Meridian Press & Research Institute respects the privacy of authors, reviewers, and readers. Personal information collected during manuscript submission, newsletter signup, or contact inquiries is used strictly for editorial communication, manuscript tracking, and scholarly dissemination.</p><p>Author email addresses are never published publicly unless explicitly authorized during publication setup. Administrative access is restricted via encrypted credentials and secure HTTP-only authentication cookies.</p>',
          termsAndConditions:
            '<h2>Terms & Conditions of Use</h2><p>By accessing this platform or submitting a manuscript to Meridian Press & Research Institute, you agree to abide by our research ethics standards, submission declarations, and intellectual property guidelines.</p><p>Authors warrant that submitted manuscripts are original works and do not infringe upon third-party copyrights. The editorial board reserves the right to decline or unpublish content found to violate academic integrity standards.</p>',
          faqs: [
            {
              category: 'Submissions',
              question: 'How do I submit a research paper for publication?',
              answer: 'Navigate to the Submit Paper page, complete the four-step form with author details, manuscript metadata, PDF upload, and originality declarations. You will immediately receive a unique Submission ID.',
            },
            {
              category: 'Submissions',
              question: 'Are submitted papers published automatically?',
              answer: 'No. Every submission enters the editorial queue as Pending Review and must be reviewed, accepted, and explicitly published by an authorized editor.',
            },
            {
              category: 'Tracking',
              question: 'How can I check the status of my submitted manuscript?',
              answer: 'Visit the Track Submission page and enter your unique Submission ID along with the email address used during submission.',
            },
            {
              category: 'Citations',
              question: 'Can I export BibTeX or RIS citations for published papers?',
              answer: 'Yes. Every published paper detail page provides formatted APA, MLA, and Chicago citations alongside one-click BibTeX and RIS downloads.',
            },
          ],
        },
      },
    },
    { upsert: true, new: true }
  );

  // 10. Seed one demonstration PaperSubmission so Admin Submissions Queue isn't empty on first visit
  if ((await PaperSubmission.countDocuments()) === 0) {
    const demoSubPdf = path.join(__dirname, '..', 'uploads', 'submissions', 'demo-submission-manuscript.pdf');
    createMinimalPdf(demoSubPdf, 'Adaptive Edge Inference for Rural Telemedicine Networks', 'Dr. Samuel Adeyemi');
    await PaperSubmission.create({
      submissionId: 'MPRI-2026-DEMO01',
      fullName: 'Dr. Samuel Adeyemi',
      email: 's.adeyemi@example.edu',
      phone: '+234 800 555 0144',
      institution: 'Lagos Institute of Health Technology',
      country: 'Nigeria',
      additionalAuthors: [{ name: 'Ngozi Eze', affiliation: 'Abuja University', email: 'n.eze@example.edu' }],
      title: 'Adaptive Edge Inference for Rural Telemedicine Networks (Demo Submission)',
      abstract:
        'This demonstration submission explores low-bandwidth model compression techniques enabling offline-resilient diagnostic triage across rural community health clinics.',
      category: categories['medical-science']._id,
      categoryName: categories['medical-science'].name,
      keywords: ['Edge AI', 'Telemedicine', 'Rural Health', 'Model Compression'],
      journalPreference: journals[1]._id,
      journalPreferenceName: journals[1].name,
      manuscriptPdfUrl: '/uploads/submissions/demo-submission-manuscript.pdf',
      declarations: {
        originality: true,
        copyright: true,
        ethics: true,
        notPublishedElsewhere: true,
      },
      status: 'Pending Review',
      statusHistory: [
        {
          status: 'Pending Review',
          note: 'Demonstration submission seeded for admin review workflow testing.',
          changedAt: new Date(),
        },
      ],
    });
  }

  console.log('Demonstration records seeded successfully.');
  await mongoose.disconnect();
  process.exit(0);
};

seedDemo().catch((err) => {
  console.error('Demo seed failed:', err);
  process.exit(1);
});
