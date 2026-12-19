import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Save,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatDate, htmlToPlainText } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import AdminActionButton from '../../components/admin/AdminActionButton';
import ActionMenu from '../../components/admin/ActionMenu';

const statusStyles = {
  'Pending Review': 'bg-[#256FA3]/70 text-[#17191D]',
  'Under Review': 'bg-[#256FA3]/70 text-[#17191D]',
  'Revision Required': 'bg-[#EEEDE9] text-[#17191D]',
  Accepted: 'bg-[#EEEDE9]/90 text-[#17191D]',
  Rejected: 'bg-rose-100/90 text-rose-900',
  Published: 'btn-accent',
};

const AdminSubmissionsPage = () => {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [journals, setJournals] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const [activeSub, setActiveSub] = useState(null);
  const [showInlinePdf, setShowInlinePdf] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    status: '',
    privateNotes: '',
    authorFeedback: '',
    sendEmailNotification: true,
  });

  const [publishModalSub, setPublishModalSub] = useState(null);
  const [publishMeta, setPublishMeta] = useState({
    title: '',
    subtitle: '',
    authorName: '',
    authorAffiliation: '',
    authorCountry: '',
    category: '',
    journal: '',
    volume: '',
    issue: '',
    pageNumbers: '',
    doi: '',
    issn: '',
    keywords: '',
    abstract: '',
    isFeatured: false,
  });
  const [busy, setBusy] = useState(false);
  const [busyAction, setBusyAction] = useState('');

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/submissions', { params: { status: statusFilter, q, limit: 50 } }),
      api.get('/admin/categories?all=true'),
      api.get('/admin/journals'),
    ])
      .then(([subRes, catRes, jRes]) => {
        setSubmissions(subRes.data.data.submissions || []);
        setCategories(catRes.data.data || []);
        setJournals(jRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  const openReview = (sub) => {
    setActiveSub(sub);
    setShowInlinePdf(false);
    setReviewForm({
      status: sub.status,
      privateNotes: htmlToPlainText(sub.privateNotes || ''),
      authorFeedback: htmlToPlainText(sub.authorFeedback || ''),
      sendEmailNotification: true,
    });
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!activeSub) return;
    setBusy(true);
    try {
      const res = await api.put(`/admin/submissions/${activeSub._id}/review`, reviewForm);
      toast.success(`Updated ${activeSub.submissionId} to "${res.data.data.status}".`, 'Review Saved');
      setActiveSub(res.data.data);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Review Update Failed');
    } finally {
      setBusy(false);
    }
  };

  const openPublishModal = (sub) => {
    setPublishModalSub(sub);
    setPublishMeta({
      title: htmlToPlainText(sub.title || ''),
      subtitle: '',
      authorName: htmlToPlainText(sub.fullName || ''),
      authorAffiliation: htmlToPlainText(sub.institution || ''),
      authorCountry: htmlToPlainText(sub.country || ''),
      category: sub.category?._id || sub.category || '',
      journal: sub.journalPreference?._id || sub.journalPreference || '',
      volume: '',
      issue: '',
      pageNumbers: '',
      doi: '',
      issn: '',
      keywords: (sub.keywords || []).join(', '),
      abstract: htmlToPlainText(sub.abstract || ''),
      isFeatured: false,
    });
  };

  const handlePublishAction = async (actionType) => {
    if (!publishModalSub || busy) return;
    setBusy(true);
    setBusyAction(actionType);
    try {
      const payload = {
        ...publishMeta,
        action: actionType,
        keywords: publishMeta.keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
      };
      const res = await api.post(`/admin/submissions/${publishModalSub._id}/publish`, payload);
      toast.success(
        actionType === 'publish'
          ? `Published "${res.data.data.paper.title}" to public catalog!`
          : `Saved "${res.data.data.paper.title}" to Research Paper Drafts.`,
        actionType === 'publish' ? 'Manuscript Published' : 'Saved as Draft'
      );
      setPublishModalSub(null);
      setActiveSub(null);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Publish Failed');
    } finally {
      setBusy(false);
      setBusyAction('');
    }
  };

  const handleDelete = async (sub) => {
    try {
      await api.delete(`/admin/submissions/${sub._id}`);
      toast.success(`Deleted submission ${sub.submissionId}.`, 'Deleted');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Delete Failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">
          Paper Submissions &amp; Review Workflow
        </h1>
        <p className="text-xs text-[#777777] mt-0.5">
          Review submitted PDFs, record private editorial notes, send author feedback, accept/reject, and explicitly publish approved manuscripts.
        </p>
      </div>

      {/* Search & Status Filter */}
      <div className="glass-surface rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between shadow-editorial-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadAll();
          }}
          className="flex gap-2 flex-1 min-w-0 w-full sm:w-auto sm:min-w-[240px]"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search Submission ID, title, author..."
              className="w-full pl-10 pr-3 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-2xl btn-accent text-xs font-semibold">
            Filter
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-xs rounded-2xl glass-input"
        >
          <option value="">All Statuses</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Under Review">Under Review</option>
          <option value="Revision Required">Revision Required</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
          <option value="Published">Published</option>
        </select>
      </div>

      {/* Submissions Table */}
      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="text-[#777777] uppercase tracking-wider text-[11px]">
              <th className="p-3.5">Submission ID</th>
              <th className="p-3.5">Manuscript &amp; Author</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Submitted</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#777777]">
                  Loading submissions...
                </td>
              </tr>
            ) : submissions.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#777777]">
                  No submissions match your criteria.
                </td>
              </tr>
            ) : (
              submissions.map((sub) => (
                <tr key={sub._id} className="hover:bg-white/60 transition-colors">
                  <td className="p-3.5 font-mono font-semibold text-[#17191D] whitespace-nowrap rounded-l-2xl">
                    {sub.submissionId}
                  </td>
                  <td className="p-3.5 max-w-sm">
                    <div className="font-semibold text-[#17191D] line-clamp-1">{sub.title}</div>
                    <div className="text-[#777777] mt-0.5">
                      {sub.fullName} &bull; {sub.institution} ({sub.country})
                    </div>
                  </td>
                  <td className="p-3.5 text-[#777777]">{sub.category?.name || sub.categoryName}</td>
                  <td className="p-3.5 text-[#777777] whitespace-nowrap">{formatDate(sub.createdAt)}</td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-1 rounded-full font-semibold whitespace-nowrap ${statusStyles[sub.status] || ''}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap rounded-r-2xl">
                    <ActionMenu
                      items={[
                        {
                          label: 'Review & Decisions',
                          icon: ClipboardCheck,
                          onClick: () => openReview(sub),
                        },
                        {
                          label: 'Open Submitted PDF',
                          icon: FileText,
                          href: `${import.meta.env.VITE_API_BASE_URL || '/api'}/admin/submissions/${sub._id}/pdf`,
                        },
                        sub.status === 'Accepted' && !sub.publishedPaper
                          ? {
                              label: 'Publish / Save as Draft',
                              icon: CheckCircle2,
                              onClick: () => openPublishModal(sub),
                            }
                          : null,
                        sub.publishedPaper?.slug
                          ? {
                              label: 'View Live Paper',
                              icon: ExternalLink,
                              to: `/research/${sub.publishedPaper.slug}`,
                              target: '_blank',
                            }
                          : null,
                        {
                          label: 'Delete Submission',
                          icon: Trash2,
                          danger: true,
                          confirmMessage: `Delete submission "${sub.submissionId}"?`,
                          onClick: () => handleDelete(sub),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {activeSub && (
        <div className="fixed inset-0 z-50 bg-[#17191D]/25 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-surface-strong rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-editorial">
            <div className="flex items-start justify-between gap-4 pb-3">
              <div>
                <span className="font-mono text-xs text-[#256FA3] font-semibold">{activeSub.submissionId}</span>
                <h2 className="font-serif text-2xl font-semibold text-[#17191D] mt-0.5">{activeSub.title}</h2>
                <p className="text-xs text-[#777777] mt-1">
                  {activeSub.fullName} ({activeSub.email}) &bull; {activeSub.institution}, {activeSub.country}
                </p>
              </div>
              <button type="button" onClick={() => setActiveSub(null)} className="p-1.5 rounded-full bg-white/80">
                <X className="w-5 h-5 text-[#17191D]" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-xs rounded-2xl bg-white/60 p-4">
              <div>
                <strong>Category:</strong> {activeSub.category?.name || activeSub.categoryName}
              </div>
              <div>
                <strong>Journal Preference:</strong> {activeSub.journalPreference?.name || 'None specified'}
              </div>
              <div>
                <strong>Keywords:</strong> {(activeSub.keywords || []).join(', ') || '—'}
              </div>
              <div>
                <strong>Declarations:</strong>{' '}
                {activeSub.declarations?.originality && activeSub.declarations?.ethics
                  ? 'All 4 Confirmed'
                  : 'Incomplete'}
              </div>
              <div className="md:col-span-2 flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInlinePdf((v) => !v)}
                  className="px-3.5 py-1.5 rounded-full btn-accent font-semibold inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> {showInlinePdf ? 'Hide Inline PDF' : 'Preview PDF Inline'}
                </button>
                <a
                  href={`${import.meta.env.VITE_API_BASE_URL || '/api'}/admin/submissions/${activeSub._id}/pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-full bg-white/85 text-[#17191D] font-semibold inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open PDF in Tab
                </a>
                {activeSub.coverLetterUrl && (
                  <a
                    href={resolveAssetUrl(activeSub.coverLetterUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-white/85 text-[#17191D] font-semibold"
                  >
                    Cover Letter
                  </a>
                )}
                {(activeSub.supportingDocs || []).map((doc, idx) => (
                  <a
                    key={idx}
                    href={resolveAssetUrl(doc.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-white/85 text-[#17191D] font-semibold"
                  >
                    Doc: {doc.name}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">Abstract</h3>
              <div
                className="p-4 rounded-2xl bg-white/60 text-sm academic-prose max-h-44 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: activeSub.abstract }}
              />
            </div>

            {showInlinePdf && (
              <div className="rounded-2xl overflow-hidden shadow-editorial-sm">
                <iframe
                  src={`${import.meta.env.VITE_API_BASE_URL || '/api'}/admin/submissions/${activeSub._id}/pdf`}
                  title={activeSub.title}
                  className="w-full h-[460px] bg-white"
                />
              </div>
            )}

            {activeSub.status !== 'Published' ? (
              <form onSubmit={handleSaveReview} className="space-y-4 pt-2">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium uppercase text-[#777777] mb-1">
                      Editorial Decision / Status
                    </label>
                    <select
                      value={reviewForm.status}
                      onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
                    >
                      <option value="Pending Review">Pending Review</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Revision Required">Revision Required</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#17191D]">
                      <input
                        type="checkbox"
                        checked={reviewForm.sendEmailNotification}
                        onChange={(e) =>
                          setReviewForm({ ...reviewForm, sendEmailNotification: e.target.checked })
                        }
                      />
                      Email author when status changes
                    </label>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium uppercase text-[#777777] mb-1">
                      Private Editorial Notes (Internal Only)
                    </label>
                    <textarea
                      rows={3}
                      value={reviewForm.privateNotes}
                      onChange={(e) => setReviewForm({ ...reviewForm, privateNotes: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
                      placeholder="Internal reviewer notes..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase text-[#777777] mb-1">
                      Feedback to Author
                    </label>
                    <textarea
                      rows={3}
                      value={reviewForm.authorFeedback}
                      onChange={(e) => setReviewForm({ ...reviewForm, authorFeedback: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
                      placeholder="Constructive review remarks..."
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <AdminActionButton
                    type="submit"
                    loading={busy && !busyAction}
                    disabled={busy}
                    loadingText="Saving"
                    icon={Send}
                  >
                    Save Review Decision
                  </AdminActionButton>

                  {activeSub.status === 'Accepted' && !activeSub.publishedPaper && (
                    <button
                      type="button"
                      onClick={() => openPublishModal(activeSub)}
                      className="btn-surface inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Proceed to Publish / Draft
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-[#EEEDE9]/80 text-xs text-[#17191D] font-medium">
                This submission has been published as an official research paper.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Publish / Save as Draft Modal */}
      {publishModalSub && (
        <div className="fixed inset-0 z-[60] bg-[#17191D]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-surface-strong rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-editorial">
            <div className="flex items-center justify-between pb-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#256FA3]/55 text-[11px] font-semibold uppercase tracking-wider text-[#17191D]">
                  Final Publication Setup
                </span>
                <h2 className="font-serif text-xl font-semibold text-[#17191D] mt-1">
                  Edit Metadata Before Publishing ({publishModalSub.submissionId})
                </h2>
              </div>
              <button type="button" onClick={() => setPublishModalSub(null)} className="p-1.5 rounded-full bg-white/80">
                <X className="w-5 h-5 text-[#17191D]" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#777777] mb-1">Title *</label>
                <input
                  type="text"
                  value={publishMeta.title}
                  onChange={(e) => setPublishMeta({ ...publishMeta, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#777777] mb-1">Subtitle</label>
                <input
                  type="text"
                  value={publishMeta.subtitle}
                  onChange={(e) => setPublishMeta({ ...publishMeta, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">Author Name *</label>
                <input
                  type="text"
                  value={publishMeta.authorName}
                  onChange={(e) => setPublishMeta({ ...publishMeta, authorName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">Affiliation</label>
                <input
                  type="text"
                  value={publishMeta.authorAffiliation}
                  onChange={(e) => setPublishMeta({ ...publishMeta, authorAffiliation: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">Category *</label>
                <select
                  value={publishMeta.category}
                  onChange={(e) => setPublishMeta({ ...publishMeta, category: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">Journal</label>
                <select
                  value={publishMeta.journal}
                  onChange={(e) => setPublishMeta({ ...publishMeta, journal: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                >
                  <option value="">Unassigned</option>
                  {journals.map((j) => (
                    <option key={j._id} value={j._id}>
                      {j.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">Volume</label>
                <input
                  type="text"
                  value={publishMeta.volume}
                  onChange={(e) => setPublishMeta({ ...publishMeta, volume: e.target.value })}
                  placeholder="Vol. 4"
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">Issue</label>
                <input
                  type="text"
                  value={publishMeta.issue}
                  onChange={(e) => setPublishMeta({ ...publishMeta, issue: e.target.value })}
                  placeholder="Issue 2"
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">Page Numbers</label>
                <input
                  type="text"
                  value={publishMeta.pageNumbers}
                  onChange={(e) => setPublishMeta({ ...publishMeta, pageNumbers: e.target.value })}
                  placeholder="101–118"
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#777777] mb-1">DOI (Optional)</label>
                <input
                  type="text"
                  value={publishMeta.doi}
                  onChange={(e) => setPublishMeta({ ...publishMeta, doi: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#777777] mb-1">Keywords</label>
                <input
                  type="text"
                  value={publishMeta.keywords}
                  onChange={(e) => setPublishMeta({ ...publishMeta, keywords: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-2xl glass-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 font-semibold text-[#17191D]">
                  <input
                    type="checkbox"
                    checked={publishMeta.isFeatured}
                    onChange={(e) => setPublishMeta({ ...publishMeta, isFeatured: e.target.checked })}
                  />
                  Mark as Featured Paper on Homepage
                </label>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap justify-end gap-3">
              <AdminActionButton
                type="button"
                variant="secondary"
                loading={busy && busyAction === 'draft'}
                disabled={busy}
                loadingText="Saving"
                icon={Save}
                onClick={() => handlePublishAction('draft')}
              >
                B. Save as Draft
              </AdminActionButton>
              <AdminActionButton
                type="button"
                variant="primary"
                loading={busy && busyAction === 'publish'}
                disabled={busy}
                loadingText="Publishing"
                icon={CheckCircle2}
                onClick={() => handlePublishAction('publish')}
              >
                A. Publish Immediately
              </AdminActionButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSubmissionsPage;
