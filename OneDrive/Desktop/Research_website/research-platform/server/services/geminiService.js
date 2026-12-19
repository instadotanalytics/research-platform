const { GoogleGenAI } = require('@google/genai');
const WebsiteSettings = require('../models/WebsiteSettings');
const ResearchPaper = require('../models/ResearchPaper');
const Category = require('../models/Category');
const Journal = require('../models/Journal');
const EditorialMember = require('../models/EditorialMember');
const Announcement = require('../models/Announcement');
const Event = require('../models/Event');
const Blog = require('../models/Blog');

const SUPPORTED_MODELS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Fast & Balanced — Recommended)' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Frontier Intelligence)' },
  { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Deep Scientific Reasoning)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Ultra-Fast / Low Cost)' },
  { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Lightweight High-Frequency)' },
];

const AI_TOOLS = {
  chat: {
    key: 'chat',
    label: 'AI Research Assistant',
    description: 'Conversational academic & site assistant grounded in our live research database.',
  },
  paper_qa: {
    key: 'paper_qa',
    label: 'Ask About Paper',
    description: 'Select any published manuscript and ask detailed questions grounded in its content.',
  },
  summarize: {
    key: 'summarize',
    label: 'Paper Summarizer',
    description: 'Structured synthesis: executive summary, methodology, findings, and limitations.',
  },
  abstract_generator: {
    key: 'abstract_generator',
    label: 'Abstract Generator',
    description: 'Generate publication-ready structured abstracts from notes or draft manuscripts.',
  },
  topic_suggestions: {
    key: 'topic_suggestions',
    label: 'Topic Suggestions',
    description: 'Explore high-impact interdisciplinary research topics tailored to our journal scope.',
  },
  literature_review: {
    key: 'literature_review',
    label: 'Literature Review',
    description: 'Synthesize thematic frameworks, research gaps, and comparative perspectives.',
  },
  keywords_generator: {
    key: 'keywords_generator',
    label: 'Keywords Generator',
    description: 'Extract precise indexing keywords, controlled descriptors, and subject terms.',
  },
  writing_assistant: {
    key: 'writing_assistant',
    label: 'Academic Writing',
    description: 'Refine clarity, scholarly tone, cohesion, and structure without inventing facts.',
  },
  citation_assistant: {
    key: 'citation_assistant',
    label: 'Citation Assistant',
    description: 'Format accurate APA 7th, MLA 9th, Chicago, BibTeX, and RIS entries.',
  },
  methodology_guidance: {
    key: 'methodology_guidance',
    label: 'Methodology Guidance',
    description: 'Design rigorous qualitative, quantitative, or mixed-methods research plans.',
  },
};

const stripTags = (html = '') =>
  String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const resolveModel = (configuredModel) => {
  const validIds = new Set(SUPPORTED_MODELS.map((m) => m.id));
  if (configuredModel && validIds.has(configuredModel)) return configuredModel;
  if (process.env.GEMINI_MODEL && validIds.has(process.env.GEMINI_MODEL.trim())) {
    return process.env.GEMINI_MODEL.trim();
  }
  return 'gemini-4-hydrogen';
};

const getAiClient = () => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the backend server.');
    err.statusCode = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Dynamically collects live organization, taxonomy, journal, editorial board,
 * event, announcement, blog, and research catalog metadata from MongoDB.
 */
const buildPlatformDatabaseContext = async () => {
  const [settings, categories, journals, editorialBoard, papers, events, announcements, blogs] =
    await Promise.all([
      WebsiteSettings.findOne({ key: 'primary' }).lean(),
      Category.find({ isActive: true }).sort({ order: 1 }).select('name slug description paperCount').lean(),
      Journal.find({ isActive: true }).sort({ name: 1 }).select('name abbreviation issn publicationFrequency researchScope').lean(),
      EditorialMember.find({ isActive: true }).sort({ order: 1 }).limit(12).select('name designation qualification institution country researchInterests').lean(),
      ResearchPaper.find({ status: 'published' })
        .sort({ publicationDate: -1 })
        .limit(20)
        .select('title slug authorName categoryName journalName publicationDate doi keywords abstract')
        .lean(),
      Event.find({ isPublished: true }).sort({ startDate: 1 }).limit(5).select('title eventType startDate location status').lean(),
      Announcement.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(5).select('title type summary').lean(),
      Blog.find({ status: 'published' }).sort({ publishedAt: -1 }).limit(8).select('title slug category authorName').lean(),
    ]);

  const orgName = settings?.organizationName || 'Meridian Press & Research Institute';
  const aboutPage = settings?.pages?.aboutPage || {};

  return `
INSTITUTION & WEBSITE KNOWLEDGE (LIVE FROM MONGODB):
- Organization: ${orgName} (${settings?.shortName || 'MPRI'})
- Tagline: ${settings?.tagline || 'Advancing Knowledge Through Research and Innovation'}
- Mission Summary: ${stripTags(aboutPage.missionContent || settings?.description || '').slice(0, 600)}
- Contact Office: Email: ${settings?.email || 'editorial@meridianresearch.org'} | Phone: ${settings?.phone || ''} | Address: ${settings?.address || ''}
- Website Navigation Paths: /research (Archive), /submit (4-Step Manuscript Submission Portal), /track-submission (Live Submission Status Tracker), /journals (Academic Journals), /authors (Contributing Authors), /editorial-board (Editorial Board), /blogs (Academic Blogs), /events (Conferences & Events), /announcements (Calls for Papers), /publication-guidelines, /research-ethics, /peer-review-policy, /publication-process, /about.
- Core Values: ${(aboutPage.coreValues || []).map((v) => `${v.title}: ${v.description}`).join(' | ')}

ACTIVE RESEARCH CATEGORIES (${categories.length}):
${categories.map((c) => `- ${c.name} (/research?category=${c.slug}): ${c.description || ''}`).join('\n')}

ACADEMIC JOURNALS (${journals.length}):
${journals.map((j) => `- ${j.name} (${j.abbreviation}, ${j.publicationFrequency}${j.issn ? `, ISSN: ${j.issn}` : ''})`).join('\n')}

EDITORIAL BOARD HIGHLIGHTS:
${editorialBoard.map((m) => `- ${m.name}, ${m.designation} (${m.institution}, ${m.country})`).join('\n')}

PUBLISHED RESEARCH ARCHIVE INDEX (${papers.length} papers):
${papers
  .map(
    (p, idx) =>
      `${idx + 1}. "${p.title}" | Author: ${p.authorName} | Category: ${p.categoryName} | Journal: ${p.journalName || 'Meridian Press'} | URL: /research/${p.slug}${p.doi ? ` | DOI: ${p.doi}` : ''} | Keywords: ${(p.keywords || []).join(', ')}`
  )
  .join('\n')}

PUBLISHED BLOGS:
${blogs.map((b) => `- "${b.title}" (${b.category}, /blogs/${b.slug})`).join('\n')}

UPCOMING EVENTS & CALLS:
${events.map((e) => `- ${e.title} (${e.eventType}, ${e.status}, ${e.location || 'Virtual'})`).join('\n')}
${announcements.map((a) => `- [${a.type}] ${a.title}: ${a.summary || ''}`).join('\n')}
`.trim();
};

const buildPaperContext = async (paperId) => {
  if (!paperId) return { contextText: '', paperDoc: null };
  const paper = await ResearchPaper.findById(paperId).lean();
  if (!paper) return { contextText: '', paperDoc: null };

  const coAuthors = (paper.coAuthors || [])
    .map((c) => `${c.name}${c.affiliation ? ` (${c.affiliation})` : ''}`)
    .join(', ');

  const contextText = `
SELECTED RESEARCH PAPER CONTEXT (FROM MONGODB):
- Paper ID: ${paper._id}
- Title: ${paper.title}
- Subtitle: ${paper.subtitle || 'N/A'}
- Primary Author: ${paper.authorName}${paper.authorAffiliation ? ` (${paper.authorAffiliation}${paper.authorCountry ? `, ${paper.authorCountry}` : ''})` : ''}
- Co-Authors: ${coAuthors || 'None'}
- Category: ${paper.categoryName}
- Journal: ${paper.journalName || 'Meridian Press'} ${paper.volume || ''} ${paper.issue || ''} ${paper.pageNumbers ? `pp. ${paper.pageNumbers}` : ''}
- Publication Date: ${paper.publicationDate ? new Date(paper.publicationDate).toISOString().slice(0, 10) : 'N/A'}
- DOI: ${paper.doi || 'Not assigned'} | ISSN: ${paper.issn || 'N/A'}
- Keywords: ${(paper.keywords || []).join(', ')}
- Public Link: /research/${paper.slug}
- Abstract:
${stripTags(paper.abstract)}
- Full Manuscript Overview / Content:
${stripTags(paper.fullDescription).slice(0, 12000)}
- References (${(paper.references || []).length}):
${(paper.references || []).slice(0, 25).map((r, i) => `[${i + 1}] ${r}`).join('\n')}
`.trim();

  return { contextText, paperDoc: paper };
};

const buildToolPromptDirective = (tool, userPrompt, options = {}) => {
  switch (tool) {
    case 'summarize':
      return `TASK: Research Paper Summarizer.\nSummarize the provided or selected research paper cleanly using well-formatted Markdown headings:\n### Executive Summary\n### Key Research Objectives & Contributions\n### Methodology Overview\n### Principal Findings\n### Limitations & Future Research Scope\n\nUser input / focus:\n${userPrompt || 'Provide a comprehensive scholarly summary of the selected paper.'}`;
    case 'paper_qa':
      return `TASK: Answer Questions About the Selected Research Paper.\nAnswer strictly and accurately based on the selected paper's metadata, abstract, content, and references in the database context. If a specific empirical figure is not included in the stored manuscript text, state that clearly rather than inventing data.\n\nScholar's Question:\n${userPrompt}`;
    case 'abstract_generator':
      return `TASK: Academic Abstract Generator.\nProduce a clear, publication-ready academic abstract (~180–280 words unless requested otherwise) organized cleanly with Background/Context, Objective, Methodology, Key Findings/Expected Contribution, and Conclusion, plus 5 suggested keywords.\n\nAuthor's Notes / Draft Details:\n${userPrompt}`;
    case 'topic_suggestions':
      return `TASK: Research Topic Suggestions.\nPropose 5–7 novel, well-scoped academic research topics aligned with Meridian Press disciplines${options.category ? ` (focus domain: ${options.category})` : ''}. For each topic include: Title, Research Gap / Rationale, Suggested Methodology, and Relevant Keywords.\n\nResearcher's Interest / Query:\n${userPrompt}`;
    case 'literature_review':
      return `TASK: Literature Review Assistant.\nHelp structure and synthesize a scholarly literature review. Identify core themes, methodological tensions, research gaps, and comparative perspectives. Include relevant papers from Meridian Press's archive when applicable, and clearly distinguish general scholarly frameworks from specific database citations.\n\nTopic / Scope:\n${userPrompt}`;
    case 'keywords_generator':
      return `TASK: Research Keywords & Subject Indexing Generator.\nGenerate structured indexing metadata: (1) 6–8 Primary Article Keywords, (2) Controlled-Vocabulary / Index Descriptors, and (3) Broader Interdisciplinary Tags aligned with Meridian Press categories.\n\nTitle / Abstract / Draft:\n${userPrompt}`;
    case 'writing_assistant':
      return `TASK: Academic Writing & Editing Assistant.\nImprove academic clarity, precision, coherence, and formal tone while preserving all original scientific facts, statistics, and meaning. Provide: (1) Refined Version and (2) Concise Editorial Rationale explaining improvements.\n\nDraft Passage & Instructions:\n${userPrompt}`;
    case 'citation_assistant':
      return `TASK: Citation & Bibliography Assistant.\nGenerate accurate citations in APA (7th ed.), MLA (9th ed.), Chicago, BibTeX, and RIS formats from the selected repository paper or user-provided metadata (${options.format ? `Highlight format: ${options.format}` : 'All standard formats'}). Never fabricate missing DOIs or page numbers.\n\nPaper Details / Request:\n${userPrompt}`;
    case 'methodology_guidance':
      return `TASK: Research Methodology & Design Guidance.\nRecommend rigorous study design, sampling strategy, variables/instrumentation, validation/statistical or qualitative analysis plan, and research ethics safeguards.\n\nStudy Context / Question:\n${userPrompt}`;
    case 'chat':
    default:
      return userPrompt;
  }
};

const classifyGeminiError = (err) => {
  const status = err?.status || err?.statusCode || 500;
  const rawMsg = String(err?.message || '').toLowerCase();

  if (err?.code === 'MISSING_API_KEY') {
    return {
      statusCode: 503,
      code: 'MISSING_API_KEY',
      logStatus: 'error',
      message: 'AI Research Assistant is not configured on the server yet. Please ask the administrator to add GEMINI_API_KEY.',
    };
  }
  if (status === 429 || rawMsg.includes('quota') || rawMsg.includes('resource_exhausted') || rawMsg.includes('rate limit')) {
    return {
      statusCode: 429,
      code: 'QUOTA_EXCEEDED',
      logStatus: 'quota_exceeded',
      message: 'Gemini API rate or quota limit has been reached. Please wait a short moment before sending another request.',
    };
  }
  if (
    status === 402 ||
    rawMsg.includes('billing') ||
    rawMsg.includes('payment') ||
    rawMsg.includes('spend') ||
    (status === 403 && (rawMsg.includes('billing') || rawMsg.includes('quota') || rawMsg.includes('disabled')))
  ) {
    return {
      statusCode: 503,
      code: 'BILLING_OR_PERMISSION_ERROR',
      logStatus: 'billing_error',
      message: 'AI Research Assistant is temporarily paused due to API project billing or quota limits. Please contact the platform administrator.',
    };
  }
  if (status === 401 || status === 403 || rawMsg.includes('api key') || rawMsg.includes('permission')) {
    return {
      statusCode: 503,
      code: 'INVALID_API_KEY',
      logStatus: 'error',
      message: 'Gemini API authentication failed. Please ask the administrator to verify the backend API key.',
    };
  }
  if (status === 503 || rawMsg.includes('unavailable') || rawMsg.includes('high demand') || rawMsg.includes('overloaded')) {
    return {
      statusCode: 503,
      code: 'MODEL_OVERLOADED',
      logStatus: 'error',
      message: 'Gemini AI servers are experiencing temporary high demand. Please try again in a few moments.',
    };
  }
  return {
    statusCode: status >= 400 && status < 500 ? status : 502,
    code: 'GEMINI_REQUEST_FAILED',
    logStatus: 'error',
    message: 'Unable to reach Gemini AI right now. Please try again shortly.',
  };
};

const extractResponseText = (resObj) => {
  if (resObj?.text && resObj.text.trim()) return resObj.text.trim();
  const parts = resObj?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();
};

const isTransientModelError = (err) => {
  const status = err?.status || err?.statusCode || 500;
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 503 ||
    status === 500 ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    err?.code === 'EMPTY_MODEL_RESPONSE'
  );
};

const invokeModelOnce = async (ai, modelId, { systemInstruction, temperature, baseMaxTokens, taskPrompt, normalizedHistory }) => {
  const isGemini4 = modelId.startsWith('gemini-4');
  const effectiveMaxOutputTokens = isGemini4
    ? Math.min(8192, Math.max(baseMaxTokens + 800, 2400))
    : baseMaxTokens;
  const config = {
    systemInstruction,
    temperature,
    maxOutputTokens: effectiveMaxOutputTokens,
    ...(isGemini4 ? { thinkingConfig: { thinkingLevel: 'LOW' } } : {}),
  };

  let responseText = '';
  if (normalizedHistory.length > 0) {
    const chat = ai.chats.create({
      model: modelId,
      config,
      history: normalizedHistory,
    });
    const result = await chat.sendMessage({ message: taskPrompt });
    responseText = extractResponseText(result);
  } else {
    const result = await ai.models.generateContent({
      model: modelId,
      contents: taskPrompt,
      config,
    });
    responseText = extractResponseText(result);
  }

  if (!responseText) {
    const retryResult = await ai.models.generateContent({
      model: modelId,
      contents: taskPrompt,
      config: {
        systemInstruction,
        temperature,
        maxOutputTokens: Math.min(8192, Math.max(effectiveMaxOutputTokens, 3200)),
        ...(isGemini4 ? { thinkingConfig: { thinkingLevel: 'LOW' } } : {}),
      },
    });
    responseText = extractResponseText(retryResult);
  }

  if (!responseText) {
    const emptyErr = new Error('Gemini returned an empty response. Please refine your prompt and try again.');
    emptyErr.code = 'EMPTY_MODEL_RESPONSE';
    emptyErr.statusCode = 502;
    throw emptyErr;
  }

  return responseText.trim();
};

const runAiAssistant = async ({
  tool = 'chat',
  prompt = '',
  paperId = '',
  history = [],
  options = {},
  aiSettings = {},
}) => {
  const ai = getAiClient();
  const primaryModel = resolveModel(aiSettings.model);
  const temperature =
    typeof aiSettings.temperature === 'number' && aiSettings.temperature >= 0 && aiSettings.temperature <= 1.5
      ? aiSettings.temperature
      : 0.4;
  const baseMaxTokens =
    typeof aiSettings.maxOutputTokens === 'number' && aiSettings.maxOutputTokens >= 200 && aiSettings.maxOutputTokens <= 8192
      ? aiSettings.maxOutputTokens
      : 1800;

  const [siteContext, paperResult] = await Promise.all([
    buildPlatformDatabaseContext(),
    buildPaperContext(paperId),
  ]);

  const systemInstruction = `You are the official AI Research Assistant for Meridian Press & Research Institute.
Follow these strict academic integrity and grounding rules:
1. Ground answers about Meridian Press (journals, submission steps, categories, editorial board, published papers, blogs, events) in the LIVE MONGODB CONTEXT provided below.
2. Never fabricate real DOI numbers, ISSN identifiers, empirical statistics, or peer-review outcomes that are not present in the provided paper or user text. Clearly identify generated drafts, suggested topics, or hypothetical designs as suggestions/drafts.
3. Format responses cleanly with Markdown headings, bullet lists, and clear academic prose.
4. Keep responses thorough yet concise, objective, and scholarly.

${siteContext}
${paperResult.contextText ? `\n\n${paperResult.contextText}` : ''}`;

  const taskPrompt = buildToolPromptDirective(tool, prompt, options);
  const maxTurns = Math.min(20, Math.max(2, Number(aiSettings.maxHistoryTurns) || 12));
  const normalizedHistory = Array.isArray(history)
    ? history
        .slice(-maxTurns)
        .filter((h) => h && (h.role === 'user' || h.role === 'model') && typeof h.content === 'string' && h.content.trim())
        .map((h) => ({
          role: h.role,
          parts: [{ text: h.content.trim().slice(0, 4000) }],
        }))
    : [];

  const fallbackPool = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
  const candidateModels = [primaryModel, ...fallbackPool.filter((m) => m !== primaryModel)];

  let lastError = null;
  let responseText = '';
  let modelUsed = primaryModel;

  for (const candidate of candidateModels) {
    try {
      responseText = await invokeModelOnce(ai, candidate, {
        systemInstruction,
        temperature,
        baseMaxTokens,
        taskPrompt,
        normalizedHistory,
      });
      modelUsed = candidate;
      break;
    } catch (err) {
      lastError = err;
      if (!isTransientModelError(err)) {
        throw err;
      }
      console.warn(`Gemini model ${candidate} unavailable (${err.status || err.code || err.message}); trying fallback...`);
    }
  }

  if (!responseText && lastError) {
    throw lastError;
  }

  return {
    reply: responseText,
    modelUsed,
    paperTitle: paperResult.paperDoc?.title || '',
    paperSlug: paperResult.paperDoc?.slug || '',
  };
};

module.exports = {
  SUPPORTED_MODELS,
  AI_TOOLS,
  resolveModel,
  runAiAssistant,
  classifyGeminiError,
};
