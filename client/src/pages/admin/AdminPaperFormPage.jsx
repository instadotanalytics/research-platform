import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, Plus, Save, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import RichTextEditor from '../../components/common/RichTextEditor';
import ImageUploadField from '../../components/common/ImageUploadField';
import AdminActionButton from '../../components/admin/AdminActionButton';
import { useToast } from '../../context/ToastContext';
import { htmlToPlainText, resolveAssetUrl } from '../../utils/format';

const AdminPaperFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [categories, setCategories] = useState([]);
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [savingAction, setSavingAction] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    abstract: '',
    fullDescription: '',
    authorName: '',
    authorAffiliation: '',
    authorCountry: '',
    authorEmail: '',
    showEmailPublicly: false,
    category: '',
    keywords: '',
    publicationDate: new Date().toISOString().slice(0, 10),
    scheduledPublishDate: '',
    journal: '',
    volume: '',
    issue: '',
    pageNumbers: '',
    doi: '',
    issn: '',
    citationInfo: '',
    status: 'draft',
    isFeatured: false,
    metaTitle: '',
    metaDescription: '',
    pdfUrl: '',
    coverImageUrl: '',
  });
  const [coAuthors, setCoAuthors] = useState([]);
  const [referencesText, setReferencesText] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    Promise.all([api.get('/admin/categories?all=true'), api.get('/admin/journals')]).then(
      ([catRes, jRes]) => {
        setCategories(catRes.data.data || []);
        setJournals(jRes.data.data || []);
      }
    );

    if (isEdit) {
      api
        .get(`/admin/papers/${id}`)
        .then((res) => {
          const p = res.data.data;
          setForm({
            title: htmlToPlainText(p.title || ''),
            subtitle: htmlToPlainText(p.subtitle || ''),
            abstract: p.abstract || '',
            fullDescription: p.fullDescription || '',
            authorName: htmlToPlainText(p.authorName || ''),
            authorAffiliation: htmlToPlainText(p.authorAffiliation || ''),
            authorCountry: htmlToPlainText(p.authorCountry || ''),
            authorEmail: p.authorEmail || '',
            showEmailPublicly: Boolean(p.showEmailPublicly),
            category: p.category?._id || p.category || '',
            keywords: (p.keywords || []).join(', '),
            publicationDate: p.publicationDate ? new Date(p.publicationDate).toISOString().slice(0, 10) : '',
            scheduledPublishDate: p.scheduledPublishDate
              ? new Date(p.scheduledPublishDate).toISOString().slice(0, 16)
              : '',
            journal: p.journal?._id || p.journal || '',
            volume: p.volume || '',
            issue: p.issue || '',
            pageNumbers: p.pageNumbers || '',
            doi: p.doi || '',
            issn: p.issn || '',
            citationInfo: htmlToPlainText(p.citationInfo || ''),
            status: p.status || 'draft',
            isFeatured: Boolean(p.isFeatured),
            metaTitle: htmlToPlainText(p.seo?.metaTitle || ''),
            metaDescription: htmlToPlainText(p.seo?.metaDescription || ''),
            pdfUrl: p.pdfUrl || '',
            coverImageUrl: p.coverImageUrl || '',
          });
          setCoAuthors(p.coAuthors || []);
          setReferencesText((p.references || []).join('\n'));
        })
        .catch((err) => toast.error(getErrorMessage(err), 'Failed to Load Paper'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleSave = async (overrideStatus = null) => {
    if (saving) return;
    if (!form.title.trim() || !form.abstract.trim() || !form.authorName.trim() || !form.category) {
      toast.error('Title, abstract, primary author, and category are required.', 'Missing Required Fields');
      return;
    }
    if (!isEdit && !pdfFile && !form.pdfUrl) {
      toast.error('Please upload a research paper PDF.', 'PDF Required');
      return;
    }

    const action = overrideStatus || 'save';
    setSaving(true);
    setSavingAction(action);
    try {
      const fd = new FormData();
      const finalStatus = overrideStatus || form.status;
      Object.entries({ ...form, status: finalStatus }).forEach(([k, v]) => {
        if (v !== undefined && v !== null) fd.append(k, v);
      });
      fd.append('coAuthors', JSON.stringify(coAuthors.filter((c) => c.name.trim())));
      fd.append(
        'references',
        JSON.stringify(
          referencesText
            .split('\n')
            .map((r) => r.trim())
            .filter(Boolean)
        )
      );
      if (pdfFile) fd.append('pdf', pdfFile);
      if (coverFile) fd.append('coverImage', coverFile);
      if (removeCover) fd.append('removeCoverImage', 'true');

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      };

      if (isEdit) {
        const res = await api.put(`/admin/papers/${id}`, fd, config);
        const updated = res.data?.data;
        if (updated?.status) {
          setForm((prev) => ({
            ...prev,
            status: updated.status,
            coverImageUrl: updated.coverImageUrl || prev.coverImageUrl,
            pdfUrl: updated.pdfUrl || prev.pdfUrl,
          }));
        }
        setCoverFile(null);
        setPdfFile(null);
        setUploadProgress(0);
        toast.success(
          finalStatus === 'published'
            ? 'Research paper updated and published cleanly.'
            : 'Research paper saved as draft cleanly.',
          finalStatus === 'published' ? 'Paper Published' : 'Draft Saved'
        );
      } else {
        const res = await api.post('/admin/papers', fd, config);
        const createdTitle = res.data?.data?.title || form.title;
        navigate('/admin/papers', {
          state: {
            message:
              finalStatus === 'published'
                ? `Published "${createdTitle}" cleanly.`
                : `Saved "${createdTitle}" as draft.`,
          },
        });
      }
    } catch (err) {
      toast.error(getErrorMessage(err), 'Save Failed');
      setUploadProgress(0);
    } finally {
      setSaving(false);
      setSavingAction('');
    }
  };

  if (loading) return <div className="p-8 glass-surface rounded-3xl">Loading paper editor...</div>;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="glass-surface-strong rounded-3xl p-6 flex flex-wrap items-center justify-between gap-3 shadow-editorial">
        <div>
          <Link
            to="/admin/papers"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-[#256FA3] mb-1.5 no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Research Papers
          </Link>
          <h1 className="font-serif text-2xl font-semibold text-[#17191D]">
            {isEdit ? 'Edit Research Paper' : 'Add New Research Paper'}
          </h1>
          <p className="text-xs text-[#777777]">
            Configure scholarly metadata, upload PDF, preview formatting, and publish or save as draft.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="btn-surface inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium"
          >
            <Eye className="w-4 h-4" /> Preview
          </button>
          <AdminActionButton
            type="button"
            variant="secondary"
            loading={saving && savingAction === 'draft'}
            disabled={saving}
            loadingText="Saving"
            icon={Save}
            onClick={() => handleSave('draft')}
          >
            Save Draft
          </AdminActionButton>
          <AdminActionButton
            type="button"
            variant="primary"
            loading={saving && savingAction === 'published'}
            disabled={saving}
            loadingText={isEdit ? 'Updating' : 'Publishing'}
            icon={CheckCircle2}
            onClick={() => handleSave('published')}
          >
            {isEdit ? 'Update & Publish' : 'Publish Paper'}
          </AdminActionButton>
        </div>
      </div>

      <div className="glass-surface-strong rounded-3xl p-6 sm:p-8 space-y-6 shadow-editorial">
        {/* Core Title & Classification */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Paper Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Subtitle</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Research Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Journal</label>
            <select
              value={form.journal}
              onChange={(e) => {
                const jId = e.target.value;
                const jObj = journals.find((j) => j._id === jId);
                setForm({
                  ...form,
                  journal: jId,
                  issn: form.issn || jObj?.issn || '',
                });
              }}
              className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
            >
              <option value="">Standalone / Unassigned</option>
              {journals.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.name} ({j.abbreviation})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Author Details */}
        <div className="pt-2 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-[#17191D]">Author Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Primary Author Name *</label>
              <input
                type="text"
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Author Affiliation</label>
              <input
                type="text"
                value={form.authorAffiliation}
                onChange={(e) => setForm({ ...form, authorAffiliation: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Country</label>
              <input
                type="text"
                value={form.authorCountry}
                onChange={(e) => setForm({ ...form, authorCountry: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Author Email</label>
              <input
                type="email"
                value={form.authorEmail}
                onChange={(e) => setForm({ ...form, authorEmail: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
              />
              <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-[#777777]">
                <input
                  type="checkbox"
                  checked={form.showEmailPublicly}
                  onChange={(e) => setForm({ ...form, showEmailPublicly: e.target.checked })}
                />
                Display email publicly on paper page
              </label>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium uppercase text-[#777777]">Co-Authors</span>
              <button
                type="button"
                onClick={() => setCoAuthors([...coAuthors, { name: '', affiliation: '', email: '' }])}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#256FA3]/50 text-xs font-semibold text-[#17191D]"
              >
                <Plus className="w-3.5 h-3.5" /> Add Co-Author
              </button>
            </div>
            {coAuthors.map((co, idx) => (
              <div key={idx} className="grid sm:grid-cols-12 gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Co-author Name"
                  value={co.name}
                  onChange={(e) =>
                    setCoAuthors(coAuthors.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)))
                  }
                  className="sm:col-span-4 px-3 py-2 text-sm rounded-xl glass-input"
                />
                <input
                  type="text"
                  placeholder="Affiliation"
                  value={co.affiliation}
                  onChange={(e) =>
                    setCoAuthors(
                      coAuthors.map((item, i) => (i === idx ? { ...item, affiliation: e.target.value } : item))
                    )
                  }
                  className="sm:col-span-4 px-3 py-2 text-sm rounded-xl glass-input"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={co.email}
                  onChange={(e) =>
                    setCoAuthors(coAuthors.map((item, i) => (i === idx ? { ...item, email: e.target.value } : item)))
                  }
                  className="sm:col-span-3 px-3 py-2 text-sm rounded-xl glass-input"
                />
                <button
                  type="button"
                  onClick={() => setCoAuthors(coAuthors.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 text-rose-600 justify-self-end p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Rich Text Abstract & Full Description */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1.5">Abstract *</label>
            <RichTextEditor
              value={form.abstract}
              onChange={(val) => setForm((f) => ({ ...f, abstract: val }))}
              minHeight="140px"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1.5">
              Full Research Description / Extended Summary
            </label>
            <RichTextEditor
              value={form.fullDescription}
              onChange={(val) => setForm((f) => ({ ...f, fullDescription: val }))}
              minHeight="220px"
            />
          </div>
        </div>

        {/* Bibliographic & Publication Details */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Volume</label>
            <input
              type="text"
              value={form.volume}
              onChange={(e) => setForm({ ...form, volume: e.target.value })}
              placeholder="Vol. 4"
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Issue</label>
            <input
              type="text"
              value={form.issue}
              onChange={(e) => setForm({ ...form, issue: e.target.value })}
              placeholder="Issue 2"
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Page Numbers</label>
            <input
              type="text"
              value={form.pageNumbers}
              onChange={(e) => setForm({ ...form, pageNumbers: e.target.value })}
              placeholder="112–128"
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">DOI (Optional)</label>
            <input
              type="text"
              value={form.doi}
              onChange={(e) => setForm({ ...form, doi: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">ISSN (Optional)</label>
            <input
              type="text"
              value={form.issn}
              onChange={(e) => setForm({ ...form, issn: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Publication Date</label>
            <input
              type="date"
              value={form.publicationDate}
              onChange={(e) => setForm({ ...form, publicationDate: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">
              Keywords (Comma separated)
            </label>
            <input
              type="text"
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">
              Status &amp; Schedule
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
              <option value="unpublished">Unpublished</option>
            </select>
            {form.status === 'scheduled' && (
              <input
                type="datetime-local"
                value={form.scheduledPublishDate}
                onChange={(e) => setForm({ ...form, scheduledPublishDate: e.target.value })}
                className="mt-2 w-full px-3 py-1.5 text-xs rounded-xl glass-input"
              />
            )}
          </div>
        </div>

        {/* File Uploads & References */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Research Paper PDF *</label>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-[#777777]"
            />
            {form.pdfUrl && id && (
              <a
                href={`${import.meta.env.VITE_API_BASE_URL || '/api'}/admin/papers/${id}/pdf`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#256FA3] font-semibold hover:underline mt-1 inline-block"
              >
                Current PDF &rarr;
              </a>
            )}
          </div>
          <div>
            <ImageUploadField
              label="Cover Image (Cloudinary: research-platform/research-papers)"
              currentUrl={removeCover ? '' : form.coverImageUrl}
              file={coverFile}
              onFileSelect={(f) => {
                setCoverFile(f);
                setRemoveCover(false);
              }}
              onRemove={() => {
                setCoverFile(null);
                setRemoveCover(true);
                setForm((prev) => ({ ...prev, coverImageUrl: '' }));
              }}
              progress={uploadProgress}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase text-[#777777] mb-1">
            References (One citation per line)
          </label>
          <textarea
            rows={4}
            value={referencesText}
            onChange={(e) => setReferencesText(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
            placeholder="Author, A. (2025). Paper title. Journal Name."
          />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#17191D]">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            Feature on Homepage
          </label>
        </div>

        {/* SEO Meta */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">SEO Meta Title (Optional)</label>
            <input
              type="text"
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">
              SEO Meta Description (Optional)
            </label>
            <input
              type="text"
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-[#17191D]/25 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-surface-strong rounded-3xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-editorial">
            <div className="flex items-center justify-between pb-3 mb-4">
              <span className="px-3 py-1 rounded-full bg-[#256FA3]/55 text-xs font-semibold uppercase tracking-wider text-[#17191D]">
                Pre-Publication Preview
              </span>
              <button type="button" onClick={() => setPreviewOpen(false)} className="p-1.5 rounded-full bg-white/80">
                <X className="w-4 h-4 text-[#17191D]" />
              </button>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#17191D]">{form.title || 'Untitled Paper'}</h2>
            {form.subtitle && <p className="font-serif italic text-[#777777] mt-1">{form.subtitle}</p>}
            <p className="text-xs text-[#777777] mt-2">
              {form.authorName} {form.authorAffiliation ? `• ${form.authorAffiliation}` : ''}
            </p>
            <div className="mt-5">
              <h3 className="text-xs font-medium uppercase text-[#17191D] mb-2">Abstract</h3>
              <div className="academic-prose text-sm rounded-2xl bg-white/60 p-4" dangerouslySetInnerHTML={{ __html: form.abstract }} />
            </div>
            {form.fullDescription && (
              <div className="mt-5">
                <div className="academic-prose text-sm" dangerouslySetInnerHTML={{ __html: form.fullDescription }} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPaperFormPage;
