import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FileUp,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Copy,
  Check,
  FileText,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';

const SubmitPaperPage = () => {
  const { categories } = useSite();
  const { toast } = useToast();
  const [journals, setJournals] = useState([]);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  const [authorInfo, setAuthorInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
    institution: '',
    country: '',
  });
  const [additionalAuthors, setAdditionalAuthors] = useState([]);
  const [researchInfo, setResearchInfo] = useState({
    title: '',
    abstract: '',
    category: '',
    keywords: '',
    journalPreference: '',
  });
  const [manuscriptPdf, setManuscriptPdf] = useState(null);
  const [supportingDocs, setSupportingDocs] = useState([]);
  const [coverLetter, setCoverLetter] = useState(null);
  const [declarations, setDeclarations] = useState({
    originality: false,
    copyright: false,
    ethics: false,
    notPublishedElsewhere: false,
  });

  useEffect(() => {
    api
      .get('/public/journals')
      .then((res) => setJournals(res.data.data || []))
      .catch(() => {});
  }, []);

  const addCoAuthor = () => {
    setAdditionalAuthors((prev) => [...prev, { name: '', email: '', affiliation: '' }]);
  };

  const updateCoAuthor = (idx, field, value) => {
    setAdditionalAuthors((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeCoAuthor = (idx) => {
    setAdditionalAuthors((prev) => prev.filter((_, i) => i !== idx));
  };

  const abstractWordCount = researchInfo.abstract.trim()
    ? researchInfo.abstract.trim().split(/\s+/).length
    : 0;

  const parsedKeywords = researchInfo.keywords
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  const selectedCategoryName =
    categories.find((c) => c._id === researchInfo.category)?.name || '—';

  const validateStep = (currentStep) => {
    setError('');
    if (currentStep === 1) {
      if (
        !authorInfo.fullName.trim() ||
        !authorInfo.email.trim() ||
        !authorInfo.institution.trim() ||
        !authorInfo.country.trim()
      ) {
        const msg = 'Please complete all required author fields (Full Name, Email, Institution, Country).';
        setError(msg);
        toast.error(msg, 'Missing Author Details');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorInfo.email)) {
        const msg = 'Please enter a valid email address.';
        setError(msg);
        toast.error(msg, 'Invalid Email');
        return false;
      }
    }
    if (currentStep === 2) {
      if (!researchInfo.title.trim() || !researchInfo.abstract.trim() || !researchInfo.category) {
        const msg = 'Please provide the manuscript title, abstract, and research category.';
        setError(msg);
        toast.error(msg, 'Missing Research Information');
        return false;
      }
    }
    if (currentStep === 3) {
      if (!manuscriptPdf) {
        const msg = 'Please upload your research manuscript in PDF format.';
        setError(msg);
        toast.error(msg, 'Manuscript PDF Required');
        return false;
      }
      if (manuscriptPdf.type !== 'application/pdf' && !manuscriptPdf.name.toLowerCase().endsWith('.pdf')) {
        const msg = 'Only PDF (.pdf) files are accepted for the primary manuscript.';
        setError(msg);
        toast.error(msg, 'Invalid File Type');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (
      !declarations.originality ||
      !declarations.copyright ||
      !declarations.ethics ||
      !declarations.notPublishedElsewhere
    ) {
      const msg = 'All four scholarly declarations must be confirmed prior to submission.';
      setError(msg);
      toast.error(msg, 'Declarations Required');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('fullName', authorInfo.fullName.trim());
      formData.append('email', authorInfo.email.trim());
      formData.append('phone', authorInfo.phone.trim());
      formData.append('institution', authorInfo.institution.trim());
      formData.append('country', authorInfo.country.trim());
      formData.append(
        'additionalAuthors',
        JSON.stringify(additionalAuthors.filter((a) => a.name.trim()))
      );

      formData.append('title', researchInfo.title.trim());
      formData.append('abstract', researchInfo.abstract.trim());
      formData.append('category', researchInfo.category);
      formData.append('keywords', researchInfo.keywords);
      if (researchInfo.journalPreference) {
        formData.append('journalPreference', researchInfo.journalPreference);
      }

      formData.append('manuscriptPdf', manuscriptPdf);
      supportingDocs.forEach((file) => formData.append('supportingDocs', file));
      if (coverLetter) formData.append('coverLetter', coverLetter);
      formData.append('declarations', JSON.stringify(declarations));

      const res = await api.post('/public/submissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmittedRecord(res.data.data);
      toast.success(
        `Manuscript submitted cleanly! Tracking ID: ${res.data.data?.submissionId || 'Generated'}`,
        'Submission Received'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg, 'Submission Failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <>
        <SeoHead title="Submission Confirmed" canonicalPath="/submit" />
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="glass-surface-strong rounded-[2rem] p-8 sm:p-10 shadow-editorial">
            <div className="flex items-center gap-3 text-[#17191D] mb-4">
              <div className="w-11 h-11 rounded-2xl bg-[#256FA3]/65 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#17191D]" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-[#17191D]">
                Manuscript Submitted Successfully
              </h1>
            </div>
            <p className="text-sm text-[#777777] leading-relaxed">
              Your research manuscript has been recorded in our editorial queue with status{' '}
              <strong className="text-[#17191D]">Pending Review</strong>. A confirmation receipt has been dispatched to{' '}
              <strong>{submittedRecord.email}</strong>.
            </p>

            <div className="my-6 rounded-2xl bg-white/75 p-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#777777]">Submission ID:</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-[#17191D]">{submittedRecord.submissionId}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(submittedRecord.submissionId);
                      setCopiedId(true);
                      setTimeout(() => setCopiedId(false), 1800);
                    }}
                    className="p-1.5 rounded-lg bg-[#256FA3]/45 hover:bg-[#256FA3]/70"
                    title="Copy Submission ID"
                  >
                    {copiedId ? <Check className="w-3.5 h-3.5 text-[#17191D]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#777777]">Title:</span>
                <span className="font-medium text-right text-[#17191D]">{submittedRecord.title}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#777777]">Initial Status:</span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#256FA3]/55 text-[#17191D]">
                  {submittedRecord.status}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#777777] mb-6">
              Please retain your Submission ID to monitor editorial progress. Manuscripts are published only after formal editorial review and approval.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to={`/track-submission?id=${encodeURIComponent(submittedRecord.submissionId)}&email=${encodeURIComponent(submittedRecord.email)}`}
                className="px-5 py-2.5 rounded-full btn-accent text-sm font-semibold hover:bg-[#2A2E36]"
              >
                Track Submission Status
              </Link>
              <Link
                to="/research"
                className="px-5 py-2.5 rounded-full bg-white/80 text-[#17191D] text-sm font-semibold hover:bg-white shadow-editorial-sm"
              >
                Browse Published Papers
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Submit Research Paper"
        description="Submit your original academic manuscript for editorial review at Meridian Press & Research Institute."
        canonicalPath="/submit"
      />

      <GlassPageHeader
        badge="Manuscript Submission Portal"
        title="Submit Research Paper"
        subtitle="Complete the four-step submission process below. Submissions enter editorial review and are never published automatically."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Indicator */}
        <div className="mb-3 h-2 w-full rounded-full bg-white/60 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#256FA3] via-[#256FA3] to-[#17191D] transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Interactive Borderless Stepper Header */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-7">
          {[
            { num: 1, label: 'Author Info' },
            { num: 2, label: 'Research Details' },
            { num: 3, label: 'Documents' },
            { num: 4, label: 'Declarations' },
          ].map((s) => {
            const canJump = s.num < step;
            return (
              <button
                key={s.num}
                type="button"
                disabled={!canJump}
                onClick={() => canJump && setStep(s.num)}
                className={`p-3.5 rounded-2xl text-left text-xs sm:text-sm font-medium transition-all ${
                  step === s.num
                    ? 'btn-accent shadow-editorial'
                    : step > s.num
                    ? 'bg-[#256FA3]/65 text-[#17191D] hover:bg-[#256FA3]/85 cursor-pointer shadow-editorial-sm'
                    : 'glass-surface-subtle text-[#777777] cursor-default'
                }`}
              >
                <span className="font-mono text-[11px] block opacity-75">Step 0{s.num}</span>
                <span className="truncate block font-semibold">{s.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleFinalSubmit} className="glass-surface-strong rounded-[2rem] p-6 sm:p-9 shadow-editorial">
          {error && (
            <div className="mb-5 p-4 rounded-2xl bg-rose-100/80 text-rose-900 text-sm flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Author Info */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#17191D] pb-2">
                Corresponding Author Information
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={authorInfo.fullName}
                    onChange={(e) => setAuthorInfo({ ...authorInfo, fullName: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                    placeholder="Dr. A. Researcher"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={authorInfo.email}
                    onChange={(e) => setAuthorInfo({ ...authorInfo, email: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                    placeholder="author@example.edu"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={authorInfo.phone}
                    onChange={(e) => setAuthorInfo({ ...authorInfo, phone: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                    placeholder="+1 555 010 2020"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                    Country *
                  </label>
                  <input
                    type="text"
                    value={authorInfo.country}
                    onChange={(e) => setAuthorInfo({ ...authorInfo, country: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                    placeholder="United Kingdom"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Institution / Research Group *
                </label>
                <input
                  type="text"
                  value={authorInfo.institution}
                  onChange={(e) => setAuthorInfo({ ...authorInfo, institution: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  placeholder="Affiliation or Research Lab"
                />
              </div>

              <div className="pt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#777777]">
                    Additional Co-Authors
                  </span>
                  <button
                    type="button"
                    onClick={addCoAuthor}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#256FA3]/50 text-xs font-semibold text-[#17191D] hover:bg-[#256FA3]/75"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Co-Author
                  </button>
                </div>
                {additionalAuthors.map((co, idx) => (
                  <div key={idx} className="grid sm:grid-cols-12 gap-2 mb-2 items-center">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={co.name}
                      onChange={(e) => updateCoAuthor(idx, 'name', e.target.value)}
                      className="sm:col-span-4 px-3 py-2 text-sm rounded-xl glass-input"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={co.email}
                      onChange={(e) => updateCoAuthor(idx, 'email', e.target.value)}
                      className="sm:col-span-4 px-3 py-2 text-sm rounded-xl glass-input"
                    />
                    <input
                      type="text"
                      placeholder="Affiliation"
                      value={co.affiliation}
                      onChange={(e) => updateCoAuthor(idx, 'affiliation', e.target.value)}
                      className="sm:col-span-3 px-3 py-2 text-sm rounded-xl glass-input"
                    />
                    <button
                      type="button"
                      onClick={() => removeCoAuthor(idx)}
                      className="sm:col-span-1 p-2 rounded-xl text-rose-600 hover:bg-rose-50 justify-self-end"
                      title="Remove co-author"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Research Information */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#17191D] pb-2">
                Research Manuscript Information
              </h2>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Research Paper Title *
                </label>
                <input
                  type="text"
                  value={researchInfo.title}
                  onChange={(e) => setResearchInfo({ ...researchInfo, title: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  placeholder="Full title of your research paper"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                    Research Category *
                  </label>
                  <select
                    value={researchInfo.category}
                    onChange={(e) => setResearchInfo({ ...researchInfo, category: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  >
                    <option value="">Select discipline</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                    Preferred Journal (Optional)
                  </label>
                  <select
                    value={researchInfo.journalPreference}
                    onChange={(e) =>
                      setResearchInfo({ ...researchInfo, journalPreference: e.target.value })
                    }
                    className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  >
                    <option value="">No specific preference</option>
                    {journals.map((j) => (
                      <option key={j._id} value={j._id}>
                        {j.name} ({j.abbreviation})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#777777]">
                    Abstract *
                  </label>
                  <span className="text-[11px] font-mono text-[#777777]">
                    {abstractWordCount} words (150–300 recommended)
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={researchInfo.abstract}
                  onChange={(e) => setResearchInfo({ ...researchInfo, abstract: e.target.value })}
                  className="w-full px-4 py-3 text-sm rounded-2xl glass-input"
                  placeholder="Provide a structured abstract summarizing background, methods, findings, and conclusion..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Keywords (Comma separated)
                </label>
                <input
                  type="text"
                  value={researchInfo.keywords}
                  onChange={(e) => setResearchInfo({ ...researchInfo, keywords: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  placeholder="e.g., Machine Learning, Clinical Triage, Calibration"
                />
                {parsedKeywords.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {parsedKeywords.map((kw, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full text-[11px] bg-[#256FA3]/50 text-[#17191D] font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Document Upload */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-serif text-xl font-semibold text-[#17191D] pb-2">
                Manuscript &amp; Supporting Documents
              </h2>

              <div className="rounded-3xl bg-[#256FA3]/25 p-6">
                <label className="block text-xs font-medium uppercase tracking-wider text-[#17191D] mb-1">
                  Primary Research Paper PDF * (PDF only, max 15 MB)
                </label>
                <p className="text-xs text-[#777777] mb-3">
                  Ensure figures, tables, and references are embedded clearly in a single PDF file.
                </p>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setManuscriptPdf(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-[#777777] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#17191D] file:text-white file:text-xs file:font-semibold hover:file:bg-[#2A2E36]"
                />
                {manuscriptPdf && (
                  <div className="mt-3 p-3 rounded-2xl bg-[#EEEDE9]/80 flex items-center justify-between text-xs text-[#17191D] font-medium">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <FileUp className="w-4 h-4 shrink-0" />
                      {manuscriptPdf.name} ({(manuscriptPdf.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                    <button
                      type="button"
                      onClick={() => setManuscriptPdf(null)}
                      className="text-[#17191D] hover:text-rose-700 p-0.5"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Supporting Documents (Optional, up to 5 files: PDF/DOC/DOCX/TXT)
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => setSupportingDocs(Array.from(e.target.files || []))}
                  className="block w-full text-sm text-[#777777] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/85 file:text-[#17191D] file:text-xs file:font-semibold"
                />
                {supportingDocs.length > 0 && (
                  <p className="mt-1.5 text-xs text-[#777777]">
                    {supportingDocs.length} supporting file(s) attached.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Cover Letter (Optional, PDF/DOC/DOCX/TXT)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => setCoverLetter(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-[#777777] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/85 file:text-[#17191D] file:text-xs file:font-semibold"
                />
              </div>
            </div>
          )}

          {/* Step 4: Declaration & Review Summary */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-serif text-xl font-semibold text-[#17191D] pb-2">
                Pre-Submission Summary &amp; Declarations
              </h2>

              <div className="rounded-2xl bg-[#256FA3]/25 p-5 text-xs space-y-2">
                <div className="font-medium uppercase tracking-wider text-[#17191D] mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#256FA3]" /> Submission Summary
                </div>
                <div>
                  <span className="text-[#777777]">Corresponding Author:</span>{' '}
                  <strong className="text-[#17191D]">{authorInfo.fullName}</strong> ({authorInfo.email}) &bull;{' '}
                  {authorInfo.institution}, {authorInfo.country}
                </div>
                <div>
                  <span className="text-[#777777]">Title:</span>{' '}
                  <strong className="text-[#17191D]">{researchInfo.title}</strong>
                </div>
                <div>
                  <span className="text-[#777777]">Category:</span> {selectedCategoryName}
                </div>
                <div>
                  <span className="text-[#777777]">Manuscript PDF:</span> {manuscriptPdf?.name}
                </div>
              </div>

              <div className="space-y-3">
                {[
                  {
                    key: 'originality',
                    label:
                      'Originality Declaration: I confirm this manuscript represents original work and all prior sources are accurately cited.',
                  },
                  {
                    key: 'copyright',
                    label:
                      'Copyright Declaration: All contributing authors have approved this submission and hold necessary rights to all figures, tables, and datasets.',
                  },
                  {
                    key: 'ethics',
                    label:
                      'Ethical Compliance: Any human, clinical, or animal studies comply with institutional research ethics standards and conflict-of-interest disclosures.',
                  },
                  {
                    key: 'notPublishedElsewhere',
                    label:
                      'Exclusivity Confirmation: This manuscript has not been published elsewhere and is not currently under active consideration by another journal.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-white/65 hover:bg-white/90 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={declarations[item.key]}
                      onChange={(e) =>
                        setDeclarations((prev) => ({ ...prev, [item.key]: e.target.checked }))
                      }
                      className="mt-1 h-4 w-4 accent-[#17191D]"
                    />
                    <span className="text-sm text-[#17191D] leading-relaxed">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 pt-4 flex items-center justify-between">
            {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="btn-surface inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>
            ) : (
              <Link to="/track-submission" className="text-xs font-semibold text-[#256FA3] hover:text-[#17191D]">
                Already submitted? Track Status &rarr;
              </Link>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="btn-accent inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-sm font-medium"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="btn-accent inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-sm font-medium disabled:opacity-60"
              >
                {submitting ? 'Submitting Manuscript...' : 'Submit Research Paper'}
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
};

export default SubmitPaperPage;
