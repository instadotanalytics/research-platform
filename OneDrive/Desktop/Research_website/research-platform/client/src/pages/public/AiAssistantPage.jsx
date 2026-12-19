import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  Compass,
  Copy,
  FileSearch,
  FileText,
  KeyRound,
  Layers,
  Lightbulb,
  MessageSquare,
  PenTool,
  Quote,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import FormattedAiResponse from '../../components/ai/FormattedAiResponse';

const TOOL_ICONS = {
  chat: MessageSquare,
  paper_qa: FileSearch,
  summarize: FileText,
  abstract_generator: PenTool,
  topic_suggestions: Lightbulb,
  literature_review: Layers,
  keywords_generator: KeyRound,
  writing_assistant: BookOpen,
  citation_assistant: Quote,
  methodology_guidance: Compass,
};

const QUICK_PROMPTS = {
  chat: [
    'What academic journals and research categories are available on Meridian Press?',
    'Explain how the 4-step manuscript submission and peer review process works.',
    'Which recent papers focus on artificial intelligence or environmental systems?',
  ],
  paper_qa: [
    'What are the core research questions and findings of this paper?',
    'What methodology and limitations are highlighted by the authors?',
    'Who is the target audience and what future work does this manuscript suggest?',
  ],
  summarize: [
    'Provide a structured executive summary covering objective, method, results, and limitations.',
    'Summarize the key scholarly contributions in concise bullet points.',
  ],
  abstract_generator: [
    'Draft a 220-word structured abstract on federated learning for privacy-preserving medical diagnostics across hospital networks.',
  ],
  topic_suggestions: [
    'Suggest 5 novel interdisciplinary research topics combining machine learning and climate resilience.',
  ],
  literature_review: [
    'Outline key themes and open research gaps in trustworthy AI governance and algorithmic auditing.',
  ],
  keywords_generator: [
    'Generate indexing keywords for a study on blockchain audit trails in academic peer review workflows.',
  ],
  writing_assistant: [
    'Refine this sentence into formal academic prose: "Our tests show the new model runs much faster and makes fewer mistakes than old systems."',
  ],
  citation_assistant: [
    'Generate APA 7th, MLA 9th, Chicago, BibTeX, and RIS citations for the selected paper.',
  ],
  methodology_guidance: [
    'Recommend an experimental validation and statistical evaluation design for a multi-center clinical NLP benchmark.',
  ],
};

const SESSION_KEY = 'mpri_ai_session_id';

const getOrInitSessionId = () => {
  try {
    let existing = localStorage.getItem(SESSION_KEY);
    if (!existing) {
      existing = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return `sess-${Date.now()}`;
  }
};

const AiAssistantPage = () => {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPaper = searchParams.get('paper') || '';
  const initialTool = searchParams.get('tool') || 'chat';

  const [config, setConfig] = useState(null);
  const [papers, setPapers] = useState([]);
  const [loadingConfig, setLoadingConfig] = useState(true);

  const [activeTool, setActiveTool] = useState(initialTool);
  const [selectedPaperId, setSelectedPaperId] = useState(initialPaper);
  const [sessionId, setSessionId] = useState(getOrInitSessionId);
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [sending, setSending] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoadingConfig(true);
    Promise.all([
      api.get('/public/ai/config'),
      api.get(`/public/ai/session/${sessionId}`).catch(() => ({ data: { data: { messages: [] } } })),
    ])
      .then(([cfgRes, histRes]) => {
        if (!active) return;
        const payload = cfgRes.data.data;
        setConfig(payload.config);
        setPapers(payload.papers || []);

        const toolsList = payload.config?.toolsCatalog || [];
        if (toolsList.length > 0 && !toolsList.some((t) => t.key === activeTool)) {
          setActiveTool(toolsList[0].key);
        }

        const savedMsgs = histRes.data?.data?.messages || [];
        if (savedMsgs.length > 0) {
          setMessages(savedMsgs);
        } else if (payload.config?.welcomeMessage) {
          setMessages([
            {
              role: 'model',
              content: payload.config.welcomeMessage,
              tool: 'chat',
              isWelcome: true,
            },
          ]);
        }
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Unable to load AI Assistant configuration.'));
      })
      .finally(() => {
        if (active) setLoadingConfig(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const pParam = searchParams.get('paper');
    const tParam = searchParams.get('tool');
    if (pParam) setSelectedPaperId(pParam);
    if (tParam) setActiveTool(tParam);
  }, [searchParams]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, sending]);

  const activeToolObj =
    config?.toolsCatalog?.find((t) => t.key === activeTool) ||
    config?.toolsCatalog?.[0] || {
      key: 'chat',
      label: 'AI Research Assistant',
      description: 'Conversational scholarly assistant.',
    };

  const selectedPaper = papers.find((p) => p._id === selectedPaperId) || null;

  const handleResetConversation = () => {
    const nextId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      localStorage.setItem(SESSION_KEY, nextId);
    } catch {
      // ignore storage errors
    }
    setSessionId(nextId);
    setMessages(
      config?.welcomeMessage
        ? [{ role: 'model', content: config.welcomeMessage, tool: activeTool, isWelcome: true }]
        : []
    );
    toast.info('Started a fresh research conversation.', 'New Session');
  };

  const submitQuery = async (overridePrompt = null) => {
    if (sending) return;
    const textToSend = (overridePrompt !== null ? overridePrompt : prompt).trim();
    const canRunPaperOnly = (activeTool === 'summarize' || activeTool === 'citation_assistant') && selectedPaperId;

    if (!textToSend && !canRunPaperOnly) {
      toast.error('Please enter your research prompt or select a paper to analyze.', 'Input Required');
      return;
    }
    if (activeTool === 'paper_qa' && !selectedPaperId && !textToSend) {
      toast.error('Please select a research paper or provide your question.', 'Paper Selection Required');
      return;
    }

    const displayUserMsg =
      textToSend || `[${activeToolObj.label}] ${selectedPaper?.title || 'Selected Paper'}`;

    const historyForApi = messages
      .filter((m) => !m.isWelcome && !m.isError)
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: displayUserMsg, tool: activeTool, paperTitle: selectedPaper?.title || '' },
    ]);
    if (overridePrompt === null) setPrompt('');
    setSending(true);

    try {
      const res = await api.post('/public/ai/assist', {
        tool: activeTool,
        prompt: textToSend,
        paperId: selectedPaperId || undefined,
        sessionId,
        history: historyForApi,
      });

      const data = res.data.data;
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content: data.reply,
          tool: data.tool,
          modelUsed: data.modelUsed,
          paperTitle: data.paperTitle,
        },
      ]);
    } catch (err) {
      const msg = getErrorMessage(err, 'AI request failed. Please try again.');
      toast.error(msg, 'AI Assistant Notice');
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content: msg,
          tool: activeTool,
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('AI response copied to clipboard.', 'Copied');
  };

  return (
    <>
      <SeoHead
        title="AI Research Assistant"
        description="Interactive Gemini-powered AI Research Assistant connected to the Meridian Press archive for paper Q&A, summarization, abstracts, literature reviews, keywords, methodology, and citations."
        canonicalPath="/ai-assistant"
      />
      <GlassPageHeader
        badge="Powered by Google Gemini AI"
        title="AI Research Assistant"
        subtitle="Explore published manuscripts, generate structured abstracts and keywords, synthesize literature reviews, and format scholarly citations backed by our live research database."
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-7">
        {loadingConfig ? (
          <div className="glass-surface-strong rounded-3xl p-10 text-center text-sm text-[#777777] animate-pulse">
            Initializing Meridian AI Research Workspace...
          </div>
        ) : config && (!config.enabled || !config.allowPublicAccess) ? (
          <div className="glass-surface-strong rounded-3xl p-10 text-center max-w-2xl mx-auto shadow-editorial">
            <Bot className="w-10 h-10 text-[#256FA3] mx-auto mb-3" />
            <h2 className="text-2xl font-semibold text-[#17191D]">AI Research Assistant Unavailable</h2>
            <p className="text-sm text-[#777777] mt-2">
              Public access to the AI Research Assistant is currently paused by the editorial administrator. You can still browse all research papers and export citations directly.
            </p>
            <Link
              to="/research"
              className="mt-5 inline-flex items-center gap-2 btn-accent px-6 py-2.5 rounded-full text-xs font-medium no-underline"
            >
              Explore Research Archive
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left Tool & Paper Context Panel */}
            <aside className="lg:col-span-4 space-y-5 min-w-0">
              <div className="bg-[#FFFFFF] rounded-3xl p-5 shadow-editorial space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#EEEDE9] flex items-center justify-center text-[#256FA3]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-[#17191D]">Academic AI Tools</h2>
                      <p className="text-[11px] text-[#777777]">Model: {config?.model}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetConversation}
                    title="New Conversation"
                    className="btn-surface inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                  {(config?.toolsCatalog || []).map((t) => {
                    const Icon = TOOL_ICONS[t.key] || Sparkles;
                    const active = activeTool === t.key;
                    return (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => {
                          setActiveTool(t.key);
                          const next = new URLSearchParams(searchParams);
                          next.set('tool', t.key);
                          setSearchParams(next, { replace: true });
                        }}
                        className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-2xl transition-colors ${
                          active
                            ? 'bg-[#256FA3] text-[#FFFFFF] shadow-editorial-sm [&_svg]:text-[#FFFFFF]'
                            : 'bg-[#F7F6F3] text-[#17191D] hover:bg-[#EEEDE9] [&_svg]:text-[#256FA3]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold">{t.label}</div>
                          <div className={`text-[10.5px] leading-snug mt-0.5 line-clamp-2 ${active ? 'text-white/85' : 'text-[#777777]'}`}>
                            {t.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Research Paper Context Selector (Live from MongoDB) */}
              <div className="bg-[#FFFFFF] rounded-3xl p-5 shadow-editorial space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#17191D]">
                  Target Research Paper (Optional)
                </label>
                <p className="text-[11px] text-[#777777] leading-relaxed">
                  Select a published paper from our database to ask questions, summarize findings, or generate citations directly from its stored content.
                </p>
                <select
                  value={selectedPaperId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedPaperId(val);
                    const next = new URLSearchParams(searchParams);
                    if (val) next.set('paper', val);
                    else next.delete('paper');
                    setSearchParams(next, { replace: true });
                  }}
                  aria-label="Select research paper context"
                  className="w-full px-3.5 py-2.5 text-xs rounded-2xl glass-input"
                >
                  <option value="">All Archive Knowledge (No single paper locked)</option>
                  {papers.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title} — {p.authorName}
                    </option>
                  ))}
                </select>

                {selectedPaper && (
                  <div className="p-3.5 rounded-2xl bg-[#F7F6F3] space-y-1.5 text-xs">
                    <div className="text-[10.5px] font-medium uppercase tracking-wider text-[#256FA3]">
                      Active Manuscript Context
                    </div>
                    <div className="font-semibold text-[#17191D] leading-snug">{selectedPaper.title}</div>
                    <div className="text-[11px] text-[#777777]">
                      {selectedPaper.authorName} &bull; {selectedPaper.categoryName}
                    </div>
                    <div className="pt-1 flex flex-wrap gap-2">
                      <Link
                        to={`/research/${selectedPaper.slug}`}
                        className="text-[11px] font-medium text-[#256FA3] hover:text-[#17191D] no-underline"
                      >
                        View Paper Page &rarr;
                      </Link>
                      <button
                        type="button"
                        onClick={() => submitQuery('Provide a structured summary of this selected research paper.')}
                        disabled={sending}
                        className="text-[11px] font-medium text-[#17191D] hover:text-[#256FA3]"
                      >
                        Quick Summarize
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* Right Conversational Workspace */}
            <section className="lg:col-span-8 bg-[#FFFFFF] rounded-3xl shadow-editorial flex flex-col min-h-[640px] max-h-[80vh] overflow-hidden min-w-0">
              {/* Active Tool Top Bar */}
              <div className="px-5 py-4 bg-[#EEEDE9]/70 border-b border-[#DCDDDF]/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#17191D]">{activeToolObj.label}</div>
                  <div className="text-[11px] text-[#777777] truncate">{activeToolObj.description}</div>
                </div>
                {selectedPaper && (
                  <span className="px-3 py-1 rounded-full bg-[#FFFFFF] text-[11px] font-medium text-[#256FA3] truncate max-w-[260px] shadow-editorial-sm">
                    Paper: {selectedPaper.title}
                  </span>
                )}
              </div>

              {/* Conversation History Stream */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F7F6F3]/50">
                {messages.map((m, idx) => {
                  const isUser = m.role === 'user';
                  return (
                    <div key={idx} className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {!isUser && (
                        <div className="w-8 h-8 rounded-xl bg-[#256FA3] text-[#FFFFFF] flex items-center justify-center shrink-0 mt-1 shadow-editorial-sm">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}

                      <div
                        className={`rounded-2xl p-4 sm:p-5 max-w-[90%] sm:max-w-[85%] min-w-0 ${
                          isUser
                            ? 'bg-[#256FA3] text-[#FFFFFF] shadow-editorial-sm'
                            : m.isError
                            ? 'bg-rose-50 border border-rose-200 text-rose-900 shadow-editorial-sm'
                            : 'bg-[#FFFFFF] text-[#17191D] shadow-editorial-sm'
                        }`}
                      >
                        {isUser ? (
                          <div className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
                            {m.content}
                          </div>
                        ) : (
                          <>
                            <FormattedAiResponse content={m.content} />
                            {!m.isWelcome && !m.isError && (
                              <div className="mt-3 pt-2.5 border-t border-[#DCDDDF]/50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#777777]">
                                <span>
                                  {m.modelUsed || config?.model}
                                  {m.paperTitle ? ` • ${m.paperTitle}` : ''}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(m.content)}
                                  className="inline-flex items-center gap-1 text-[#256FA3] hover:text-[#17191D] font-medium"
                                >
                                  <Copy className="w-3 h-3" /> Copy
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {isUser && (
                        <div className="w-8 h-8 rounded-xl bg-[#17191D] text-[#FFFFFF] flex items-center justify-center shrink-0 mt-1">
                          <User className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#256FA3] text-[#FFFFFF] flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-[#FFFFFF] rounded-2xl px-5 py-4 shadow-editorial-sm flex items-center gap-2.5 text-xs text-[#777777]">
                      <span>Analyzing manuscript &amp; research database</span>
                      <span className="loading-dots inline-flex items-center gap-1 text-[#256FA3]">
                        <span />
                        <span />
                        <span />
                      </span>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Suggested Tool Prompts + Composer */}
              <div className="p-4 sm:p-5 bg-[#FFFFFF] border-t border-[#DCDDDF]/60 space-y-3 shrink-0">
                {(QUICK_PROMPTS[activeTool] || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {(QUICK_PROMPTS[activeTool] || []).map((qText, i) => (
                      <button
                        key={i}
                        type="button"
                        disabled={sending}
                        onClick={() => submitQuery(qText)}
                        className="px-3 py-1 rounded-full bg-[#F7F6F3] hover:bg-[#EEEDE9] text-[11px] font-medium text-[#17191D] transition-colors text-left truncate max-w-full"
                      >
                        {qText}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitQuery();
                  }}
                  className="flex items-end gap-2.5"
                >
                  <textarea
                    rows={2}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        submitQuery();
                      }
                    }}
                    placeholder={`Ask ${activeToolObj.label}... (Press Enter to send, Shift+Enter for new line)`}
                    className="flex-1 px-4 py-2.5 text-sm rounded-2xl glass-input resize-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn-accent h-11 px-5 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                  >
                    {sending ? (
                      <span className="loading-dots inline-flex items-center gap-1">
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span className="hidden sm:inline">Send</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </section>
          </div>
        )}
      </div>
    </>
  );
};

export default AiAssistantPage;
