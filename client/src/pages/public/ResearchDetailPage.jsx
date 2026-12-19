import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  Quote,
  Share2,
  Sparkles,
  Type,
  User,
} from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import PaperCard from '../../components/research/PaperCard';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { useReadingList } from '../../context/ReadingListContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, stripHtml } from '../../utils/format';
import {
  downloadTextFile,
  generateApaCitation,
  generateBibTex,
  generateChicagoCitation,
  generateMlaCitation,
  generateRis,
} from '../../utils/citations';

const ResearchDetailPage = () => {
  const { slug } = useParams();
  const { isSaved, toggleSave } = useReadingList();
  const { toast } = useToast();
  const [paper, setPaper] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [citationTab, setCitationTab] = useState('APA');
  const [copied, setCopied] = useState(false);
  const [copiedDoi, setCopiedDoi] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setShowPdfViewer(false);

    api
      .get(`/public/papers/${slug}`)
      .then((res) => {
        if (!active) return;
        setPaper(res.data.data.paper);
        setRelated(res.data.data.related || []);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || 'Paper not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleDownloadPdf = () => {
    if (!paper) return;
    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
    setPaper((prev) => (prev ? { ...prev, downloadsCount: (prev.downloadsCount || 0) + 1 } : prev));
    window.open(`${apiBase}/public/papers/${paper._id}/pdf?download=1`, '_blank', 'noopener,noreferrer');
  };

  const getCitationText = () => {
    if (!paper) return '';
    if (citationTab === 'APA') return generateApaCitation(paper);
    if (citationTab === 'MLA') return generateMlaCitation(paper);
    if (citationTab === 'Chicago') return generateChicagoCitation(paper);
    if (citationTab === 'BibTeX') return generateBibTex(paper);
    return generateRis(paper);
  };

  const handleCopyCitation = () => {
    navigator.clipboard.writeText(getCitationText());
    setCopied(true);
    toast.success(`${citationTab} citation copied to clipboard.`, 'Copied');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCopyDoi = () => {
    if (!paper?.doi) return;
    navigator.clipboard.writeText(paper.doi);
    setCopiedDoi(true);
    toast.success('DOI copied to clipboard.', 'Copied');
    setTimeout(() => setCopiedDoi(false), 1800);
  };

  const handleShare = (platform) => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(paper?.title || '');
    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?url=${url}&text=${title}`, '_blank', 'noopener');
    } else if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener');
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-14 space-y-4 animate-pulse">
        <div className="h-8 bg-white/60 rounded-2xl w-2/3" />
        <div className="h-4 bg-white/60 rounded-2xl w-1/3" />
        <div className="h-64 glass-surface rounded-3xl" />
      </div>
    );
  }

  if (error || !paper) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="glass-surface-strong rounded-3xl p-10 shadow-editorial">
          <h1 className="font-serif text-3xl font-semibold text-[#17191D]">Research Paper Unavailable</h1>
          <p className="text-sm text-[#777777] mt-2">{error}</p>
          <Link to="/research" className="inline-block mt-6 px-6 py-2.5 rounded-full btn-accent text-sm font-semibold">
            Return to Research Archive
          </Link>
        </div>
      </div>
    );
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
  const pdfAbsoluteUrl = `${apiBase}/public/papers/${paper._id}/pdf`;
  const saved = isSaved(paper._id);
  const plainTextLength = stripHtml(`${paper.abstract || ''} ${paper.fullDescription || ''}`)
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(plainTextLength / 210));
  const fullPdfUrl = pdfAbsoluteUrl.startsWith('http') ? pdfAbsoluteUrl : `${window.location.origin}${pdfAbsoluteUrl}`;

  const scholarMeta = {
    citation_title: paper.title,
    citation_author: [paper.authorName, ...(paper.coAuthors || []).map((c) => c.name)].filter(Boolean),
    citation_publication_date: paper.publicationDate ? new Date(paper.publicationDate).toISOString().slice(0, 10) : '',
    citation_journal_title: paper.journalName || 'Meridian Press & Research Institute',
    citation_volume: paper.volume || '',
    citation_issue: paper.issue || '',
    citation_firstpage: paper.pageNumbers ? String(paper.pageNumbers).split(/[-–]/)[0]?.trim() : '',
    citation_doi: paper.doi || '',
    citation_issn: paper.issn || '',
    citation_pdf_url: fullPdfUrl,
    citation_abstract_html_url: `${window.location.origin}/research/${paper.slug}`,
    citation_keywords: (paper.keywords || []).join('; '),
  };

  const scholarlySchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ScholarlyArticle',
        headline: paper.title,
        alternativeHeadline: paper.subtitle || undefined,
        author: [
          { '@type': 'Person', name: paper.authorName, affiliation: paper.authorAffiliation || undefined },
          ...(paper.coAuthors || []).map((c) => ({ '@type': 'Person', name: c.name })),
        ],
        datePublished: paper.publicationDate,
        description: stripHtml(paper.abstract).slice(0, 300),
        keywords: (paper.keywords || []).join(', '),
        isPartOf: paper.journalName ? { '@type': 'Periodical', name: paper.journalName, issn: paper.issn || undefined } : undefined,
        identifier: paper.doi || undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: window.location.origin },
          { '@type': 'ListItem', position: 2, name: 'Research Papers', item: `${window.location.origin}/research` },
          { '@type': 'ListItem', position: 3, name: paper.title, item: window.location.href },
        ],
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={paper.seo?.metaTitle || paper.title}
        description={paper.seo?.metaDescription || stripHtml(paper.abstract).slice(0, 160)}
        keywords={paper.keywords}
        canonicalPath={`/research/${paper.slug}`}
        ogType="article"
        ogImage={paper.coverImageUrl}
        structuredData={scholarlySchema}
        scholarMeta={scholarMeta}
      />

      {/* Frosted Breadcrumb Pill */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="inline-flex flex-wrap items-center gap-1.5 px-4 py-2 rounded-full glass-surface text-xs text-[#777777]">
          <Link to="/" className="hover:text-[#17191D]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/research" className="hover:text-[#17191D]">Research Papers</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#17191D] font-semibold truncate max-w-xs sm:max-w-md">{paper.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Primary Article Column */}
          <div className="lg:col-span-8 space-y-7">
            <article className="glass-surface-strong rounded-[2rem] p-6 sm:p-10 shadow-editorial">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <Link
                  to={`/research?category=${encodeURIComponent(paper.category?.slug || '')}`}
                  className="px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#256FA3]/12 text-[#256FA3] no-underline"
                >
                  {paper.category?.name || paper.categoryName}
                </Link>
                {paper.journalName && (
                  <span className="px-3 py-1 rounded-full bg-[#EEEDE9] text-xs font-medium text-[#17191D]">
                    {paper.journalName}
                    {paper.volume ? ` • ${paper.volume}` : ''}
                    {paper.issue ? `, ${paper.issue}` : ''}
                    {paper.pageNumbers ? ` • pp. ${paper.pageNumbers}` : ''}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F7F6F3] text-xs font-medium text-[#777777]">
                  <Clock className="w-3.5 h-3.5 text-[#256FA3]" /> ~{readingMinutes} min read ({plainTextLength} words)
                </span>
              </div>

              <h1 className="text-2xl sm:text-[36px] font-semibold text-[#17191D] leading-[1.16]">
                {paper.title}
              </h1>
              {paper.subtitle && (
                <p className="mt-3 text-lg font-medium text-[#777777] leading-snug">
                  {paper.subtitle}
                </p>
              )}

              {/* Author & Co-Author Chips */}
              <div className="mt-6 space-y-2.5 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 shadow-editorial-sm font-semibold text-[#17191D] text-xs">
                    <User className="w-3.5 h-3.5 text-[#256FA3]" />
                    {paper.authorName}
                  </span>
                  {paper.coAuthors?.map((co, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/60 text-[#777777] font-medium text-xs"
                    >
                      {co.name}
                      {co.affiliation ? <span className="text-[#777777]">({co.affiliation})</span> : null}
                    </span>
                  ))}
                </div>
                {paper.authorAffiliation && (
                  <p className="text-xs text-[#777777]">
                    Affiliation: <span className="font-semibold text-[#17191D]">{paper.authorAffiliation}</span>
                    {paper.authorCountry ? `, ${paper.authorCountry}` : ''}
                  </p>
                )}
                {paper.showEmailPublicly && paper.authorEmail && (
                  <p className="text-xs text-[#777777] inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#777777]" />
                    <a href={`mailto:${paper.authorEmail}`} className="text-[#17191D] font-medium hover:underline">
                      {paper.authorEmail}
                    </a>
                  </p>
                )}
              </div>

              {/* Action Bar */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 pb-4">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="btn-accent inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium"
                >
                  <Download className="w-4 h-4" />
                  Download Full PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowPdfViewer((v) => !v)}
                  className="btn-surface inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium"
                >
                  <FileText className="w-4 h-4 text-[#256FA3]" />
                  {showPdfViewer ? 'Hide PDF Viewer' : 'Read PDF Inline'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const wasSaved = saved;
                    toggleSave(paper);
                    if (wasSaved) toast.info('Removed from Reading Library.');
                    else toast.success('Saved to your Reading Library.', 'Bookmarked');
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                    saved
                      ? 'bg-[#256FA3]/15 text-[#256FA3]'
                      : 'btn-surface'
                  }`}
                >
                  {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4 text-[#256FA3]" />}
                  {saved ? 'Saved in Library' : 'Save to Library'}
                </button>
                <a
                  href="#cite-paper"
                  className="btn-surface inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium no-underline"
                >
                  <Quote className="w-4 h-4 text-[#256FA3]" /> Cite
                </a>
                <Link
                  to={`/ai-assistant?paper=${paper._id}&tool=paper_qa`}
                  className="btn-surface inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium no-underline"
                >
                  <Sparkles className="w-4 h-4 text-[#256FA3]" /> Ask AI
                </Link>

                <div className="sm:ml-auto flex items-center gap-2 text-xs text-[#777777]">
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F7F6F3]">
                    <Eye className="w-3.5 h-3.5 text-[#256FA3]" /> {paper.viewsCount} views
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F7F6F3]">
                    <Download className="w-3.5 h-3.5 text-[#256FA3]" /> {paper.downloadsCount} downloads
                  </span>
                </div>
              </div>

              {/* Section Jump & Reading Comfort Bar */}
              <div className="mb-6 py-2.5 px-4 rounded-2xl bg-[#F7F6F3] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-3 text-[#777777]">
                  <a href="#abstract-section" className="hover:text-[#256FA3] font-medium no-underline">Abstract</a>
                  {paper.fullDescription && (
                    <a href="#full-text-section" className="hover:text-[#256FA3] font-medium no-underline">Full Text</a>
                  )}
                  {paper.references?.length > 0 && (
                    <a href="#references-section" className="hover:text-[#256FA3] font-medium no-underline">References ({paper.references.length})</a>
                  )}
                  <a href="#cite-paper" className="hover:text-[#256FA3] font-medium no-underline">Citation</a>
                </div>
                <button
                  type="button"
                  onClick={() => setLargeText((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] text-[#17191D] font-medium shadow-editorial-sm"
                >
                  <Type className="w-3.5 h-3.5 text-[#256FA3]" />
                  {largeText ? 'Standard Text' : 'Comfortable Large Text'}
                </button>
              </div>

              {/* Embedded PDF Viewer */}
              {showPdfViewer && (
                <div className="mb-7 rounded-2xl overflow-hidden shadow-editorial bg-white/80">
                  <div className="px-4 py-2.5 bg-[#EEEDE9] text-[#17191D] text-xs flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">Manuscript PDF Preview</span>
                    <a
                      href={pdfAbsoluteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#256FA3] hover:text-[#17191D] font-semibold no-underline"
                    >
                      Open PDF in New Tab <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <iframe
                    src={pdfAbsoluteUrl}
                    title={paper.title}
                    className="w-full h-[640px] bg-white"
                  />
                  <div className="px-4 py-2 bg-white/60 text-[11px] text-[#777777]">
                    If the inline viewer does not render in your browser, use &ldquo;Open PDF in New Tab&rdquo; or &ldquo;Download Full PDF&rdquo; above.
                  </div>
                </div>
              )}

              {/* Abstract */}
              <div id="abstract-section" className="mt-2 scroll-mt-28">
                <h2 className="text-xl font-semibold text-[#17191D] mb-3">Abstract</h2>
                <div
                  className={`academic-prose rounded-2xl bg-[#F7F6F3] p-5 sm:p-6 ${largeText ? 'text-[17.5px] leading-[1.85]' : ''}`}
                  dangerouslySetInnerHTML={{ __html: paper.abstract }}
                />
              </div>

              {/* Keywords */}
              {paper.keywords?.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-[#777777] mb-2.5">
                    Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {paper.keywords.map((kw, i) => (
                      <Link
                        key={i}
                        to={`/research?q=${encodeURIComponent(kw)}`}
                        className="px-3 py-1 rounded-full text-xs bg-white/80 hover:bg-[#17191D] hover:text-white transition-colors text-[#17191D] font-medium shadow-editorial-sm no-underline"
                      >
                        {kw}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Full Description / Body */}
              {paper.fullDescription && (
                <div id="full-text-section" className="mt-8 pt-4 scroll-mt-28">
                  <div
                    className={`academic-prose ${largeText ? 'text-[18px] leading-[1.9]' : ''}`}
                    dangerouslySetInnerHTML={{ __html: paper.fullDescription }}
                  />
                </div>
              )}

              {/* References */}
              {paper.references?.length > 0 && (
                <div id="references-section" className="mt-8 rounded-2xl bg-[#F7F6F3] p-5 sm:p-6 scroll-mt-28">
                  <h2 className="font-serif text-xl font-semibold text-[#17191D] mb-3">References</h2>
                  <ol className="list-decimal pl-5 space-y-2.5 text-sm text-[#777777]">
                    {paper.references.map((ref, idx) => (
                      <li key={idx} className="leading-relaxed">{ref}</li>
                    ))}
                  </ol>
                </div>
              )}
            </article>

            {/* Citation Generator */}
            <section id="cite-paper" className="glass-surface-strong rounded-3xl p-6 sm:p-8 scroll-mt-24 shadow-editorial">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Quote className="w-5 h-5 text-[#256FA3]" />
                  <h2 className="font-serif text-xl font-semibold text-[#17191D]">Cite This Paper</h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['APA', 'MLA', 'Chicago', 'BibTeX', 'RIS'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setCitationTab(tab)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        citationTab === tab
                          ? 'btn-accent'
                          : 'bg-white/75 text-[#17191D] hover:bg-white'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <pre className="p-4 rounded-2xl bg-white/80 text-xs font-mono text-[#17191D] whitespace-pre-wrap break-words leading-relaxed">
                {getCitationText()}
              </pre>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyCitation}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-accent text-xs font-semibold hover:bg-[#2A2E36]"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied to Clipboard' : 'Copy Citation'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(generateBibTex(paper), `${paper.slug}.bib`)}
                  className="px-4 py-2 rounded-full bg-white/85 text-xs font-semibold text-[#17191D] hover:bg-white shadow-editorial-sm"
                >
                  Export .BibTeX
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(generateRis(paper), `${paper.slug}.ris`)}
                  className="px-4 py-2 rounded-full bg-white/85 text-xs font-semibold text-[#17191D] hover:bg-white shadow-editorial-sm"
                >
                  Export .RIS
                </button>
              </div>
            </section>
          </div>

          {/* Right Metadata Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {paper.coverImageUrl && (
              <Tilt3DCard maxTilt={5} className="glass-surface rounded-3xl p-3 shadow-editorial">
                <SmartImage
                  src={paper.coverImageUrl}
                  alt={`${paper.title} cover image`}
                  width={700}
                  className="w-full h-52 object-cover rounded-2xl"
                />
              </Tilt3DCard>
            )}

            <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#17191D] mb-4">
                Publication Details
              </h3>
              <dl className="space-y-3 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#777777]">Published Date</dt>
                  <dd className="font-semibold text-[#17191D] inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#256FA3]" />
                    {formatDate(paper.publicationDate)}
                  </dd>
                </div>
                {paper.journalName && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#777777]">Journal</dt>
                    <dd className="font-semibold text-[#17191D] text-right">
                      {paper.journal?.slug ? (
                        <Link to={`/journals/${paper.journal.slug}`} className="hover:underline">
                          {paper.journalName}
                        </Link>
                      ) : (
                        paper.journalName
                      )}
                    </dd>
                  </div>
                )}
                {paper.volume && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#777777]">Volume / Issue</dt>
                    <dd className="font-semibold text-[#17191D]">
                      {paper.volume} {paper.issue ? `(${paper.issue})` : ''}
                    </dd>
                  </div>
                )}
                {paper.pageNumbers && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#777777]">Pages</dt>
                    <dd className="font-mono text-[#17191D]">{paper.pageNumbers}</dd>
                  </div>
                )}
                {paper.issn && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#777777]">ISSN</dt>
                    <dd className="font-mono text-[#17191D]">{paper.issn}</dd>
                  </div>
                )}
                {paper.doi && (
                  <div className="flex justify-between items-center gap-2">
                    <dt className="text-[#777777]">DOI</dt>
                    <dd className="font-mono text-[#17191D] break-all text-right flex items-center gap-1.5">
                      <span>{paper.doi}</span>
                      <button
                        type="button"
                        onClick={handleCopyDoi}
                        title="Copy DOI"
                        className="p-1 rounded-lg bg-white/80 hover:bg-white"
                      >
                        {copiedDoi ? <Check className="w-3 h-3 text-[#17191D]" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#17191D] mb-3.5 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-[#256FA3]" /> Share Research
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleShare('linkedin')}
                  className="flex-1 py-2 rounded-full text-xs font-semibold bg-white/80 hover:bg-white text-[#17191D]"
                >
                  LinkedIn
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('twitter')}
                  className="flex-1 py-2 rounded-full text-xs font-semibold bg-white/80 hover:bg-white text-[#17191D]"
                >
                  X / Twitter
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('copy')}
                  className="flex-1 py-2 rounded-full text-xs font-semibold btn-accent"
                >
                  Copy Link
                </button>
              </div>
            </div>

            <Tilt3DCard maxTilt={5} className="glass-surface-strong rounded-[2rem] p-6 shadow-editorial bg-gradient-to-br from-[#256FA3]/45 via-[#FFFFFF]/80 to-[#256FA3]/45">
              <BookOpen className="w-5 h-5 text-[#17191D] mb-2" />
              <h3 className="text-lg font-semibold text-[#17191D]">Submit Your Manuscript</h3>
              <p className="text-xs font-normal text-[#777777] mt-1 mb-4">
                Have original research in {paper.categoryName}? Submit through our editorial portal.
              </p>
              <Link
                to="/submit"
                className="btn-accent inline-block px-5 py-2.5 rounded-full text-xs font-medium"
              >
                Submit Paper &rarr;
              </Link>
            </Tilt3DCard>
          </aside>
        </div>

        {/* Related Papers */}
        {related.length > 0 && (
          <section className="mt-12 pt-4">
            <h2 className="font-serif text-2xl font-semibold text-[#17191D] mb-6">
              Related Research Papers
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {related.map((rel) => (
                <PaperCard key={rel._id} paper={rel} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default ResearchDetailPage;
