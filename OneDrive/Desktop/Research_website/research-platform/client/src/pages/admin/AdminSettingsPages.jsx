import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  FileText,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import RichTextEditor from '../../components/common/RichTextEditor';
import ImageUploadField from '../../components/common/ImageUploadField';
import SmartImage from '../../components/common/SmartImage';
import BrandLogo from '../../components/common/BrandLogo';
import AdminActionButton from '../../components/admin/AdminActionButton';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, htmlToPlainText, optimizeCloudinaryUrl, resolveAssetUrl } from '../../utils/format';

const FeedbackBanner = ({ feedback }) => {
  const { toast } = useToast();
  useEffect(() => {
    if (!feedback?.text) return;
    if (feedback.type === 'error') toast.error(feedback.text);
    else toast.success(feedback.text);
  }, [feedback]);
  return null;
};

const DEFAULT_ABOUT_PAGE = {
  heading: 'About Meridian Press & Research Institute',
  introduction:
    'An independent international academic publishing institute advancing rigorous, reproducible scholarship across science, engineering, medicine, and the humanities.',
  missionTitle: 'Our Mission & Scholarly Mandate',
  missionContent:
    '<p>Meridian Press & Research Institute connects researchers, academic institutions, and practitioners worldwide by maintaining transparent manuscript evaluation workflows and open-access archival publications.</p>',
  missionImageUrl: '',
  missionImagePublicId: '',
  visionTitle: 'Vision & Institutional Objectives',
  visionContent:
    '<p>We aim to lower structural barriers to scientific exchange by coupling clean editorial oversight with permanent canonical research archives, structured citation exporters, and verifiable metadata standards.</p>',
  coreValues: [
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
  focusAreas: [
    { title: 'Artificial Intelligence & Computing', description: 'Interpretable models, distributed systems, and verified software architecture.' },
    { title: 'Biomedical & Environmental Sciences', description: 'Evidence-driven inquiry in clinical informatics, sustainability, and earth systems.' },
    { title: 'Economics, Policy & Society', description: 'Quantitative studies on institutional governance, education, and global development.' },
  ],
  highlights: [
    { label: 'Core Disciplines', value: '10+' },
    { label: 'Open Access', value: '100%' },
    { label: 'Citation Formats', value: '5 Standard Exports' },
    { label: 'Editorial Process', value: 'Multi-Stage Review' },
  ],
  sections: [],
  showGallery: true,
};

const normalizeAboutPage = (raw = {}) => ({
  ...DEFAULT_ABOUT_PAGE,
  ...raw,
  heading: htmlToPlainText(raw.heading || DEFAULT_ABOUT_PAGE.heading),
  introduction: htmlToPlainText(raw.introduction || DEFAULT_ABOUT_PAGE.introduction),
  missionTitle: htmlToPlainText(raw.missionTitle || DEFAULT_ABOUT_PAGE.missionTitle),
  missionContent: raw.missionContent || DEFAULT_ABOUT_PAGE.missionContent,
  missionImageUrl: raw.missionImageUrl || '',
  missionImagePublicId: raw.missionImagePublicId || '',
  visionTitle: htmlToPlainText(raw.visionTitle || DEFAULT_ABOUT_PAGE.visionTitle),
  visionContent: raw.visionContent || DEFAULT_ABOUT_PAGE.visionContent,
  coreValues: Array.isArray(raw.coreValues) && raw.coreValues.length > 0 ? raw.coreValues : DEFAULT_ABOUT_PAGE.coreValues,
  focusAreas: Array.isArray(raw.focusAreas) && raw.focusAreas.length > 0 ? raw.focusAreas : DEFAULT_ABOUT_PAGE.focusAreas,
  highlights: Array.isArray(raw.highlights) && raw.highlights.length > 0 ? raw.highlights : DEFAULT_ABOUT_PAGE.highlights,
  sections: Array.isArray(raw.sections) ? [...raw.sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : [],
  showGallery: raw.showGallery !== false,
});

/* ==================== WEBSITE PAGES EDITOR ==================== */
export const AdminWebsitePagesPage = () => {
  const { refreshSite } = useSite();
  const [settings, setSettings] = useState(null);
  const [activeKey, setActiveKey] = useState('aboutUs');
  const [saving, setSaving] = useState(false);
  const [uploadingImageKey, setUploadingImageKey] = useState('');
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });

  useEffect(() => {
    api.get('/admin/settings').then((r) => {
      const data = r.data.data;
      setSettings({
        ...data,
        pages: {
          ...data.pages,
          aboutPage: normalizeAboutPage(data.pages?.aboutPage),
        },
      });
    });
  }, []);

  if (!settings) return <div className="p-6 glass-surface rounded-3xl">Loading pages...</div>;

  const pageTabs = [
    { key: 'aboutUs', label: 'About Us' },
    { key: 'publicationGuidelines', label: 'Publication Guidelines' },
    { key: 'researchEthics', label: 'Research Ethics' },
    { key: 'peerReviewPolicy', label: 'Peer Review Policy' },
    { key: 'publicationProcess', label: 'Publication Process' },
    { key: 'privacyPolicy', label: 'Privacy Policy' },
    { key: 'termsAndConditions', label: 'Terms & Conditions' },
    { key: 'faqs', label: 'FAQs' },
  ];

  const aboutPage = normalizeAboutPage(settings.pages?.aboutPage);

  const updateAboutPage = (updater) => {
    setSettings((prev) => {
      const current = normalizeAboutPage(prev.pages?.aboutPage);
      const nextAbout = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      return {
        ...prev,
        pages: {
          ...prev.pages,
          aboutPage: nextAbout,
        },
      };
    });
  };

  const handleAboutImageUpload = async (file, key, onUploaded) => {
    if (!file) return;
    setUploadingImageKey(key);
    setFeedback({ type: 'success', text: '' });
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('altText', 'About institute image');
      const res = await api.post('/admin/settings/about-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUploaded(res.data.data);
      setFeedback({ type: 'success', text: 'Image uploaded to Cloudinary. Click Save Changes to publish.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setUploadingImageKey('');
    }
  };

  const moveSection = (idx, dir) => {
    updateAboutPage((prev) => {
      const list = [...(prev.sections || [])];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return prev;
      const [moved] = list.splice(idx, 1);
      list.splice(target, 0, moved);
      return { ...prev, sections: list.map((sec, i) => ({ ...sec, order: i })) };
    });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setFeedback({ type: 'success', text: '' });
    try {
      const payloadPages = {
        ...settings.pages,
        aboutPage: {
          ...aboutPage,
          sections: (aboutPage.sections || []).map((sec, idx) => ({ ...sec, order: idx })),
        },
      };
      const res = await api.put('/admin/settings', { pages: payloadPages });
      if (res.data?.data?.pages) {
        setSettings((prev) => ({
          ...prev,
          pages: {
            ...res.data.data.pages,
            aboutPage: normalizeAboutPage(res.data.data.pages.aboutPage),
          },
        }));
      }
      await refreshSite();
      setFeedback({ type: 'success', text: 'Page content saved and live on the public website.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-surface-strong rounded-3xl p-6 flex flex-wrap items-center justify-between gap-3 shadow-editorial">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Website Pages Content</h1>
          <p className="text-xs text-[#777777] mt-0.5">
            Manage the complete public About page and institutional policy documents.
          </p>
        </div>
        <AdminActionButton
          type="button"
          loading={saving}
          loadingText="Saving"
          icon={Save}
          onClick={handleSave}
        >
          Save Changes
        </AdminActionButton>
      </div>
      <FeedbackBanner feedback={feedback} />

      <div className="flex flex-wrap gap-2">
        {pageTabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveKey(t.key)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium transition-all ${
              activeKey === t.key ? 'btn-accent shadow-editorial-sm' : 'btn-surface'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        {activeKey === 'aboutUs' ? (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#17191D]">1. Page Heading &amp; Introduction</h2>
              <div>
                <label className="block text-xs font-medium text-[#777777] mb-1">Page Heading</label>
                <input
                  value={aboutPage.heading}
                  onChange={(e) => updateAboutPage({ heading: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#777777] mb-1">Introduction Lead Paragraph</label>
                <textarea
                  rows={2}
                  value={aboutPage.introduction}
                  onChange={(e) => updateAboutPage({ introduction: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#DCDDDF] space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#17191D]">2. About Institute &amp; Mission</h2>
              <div>
                <label className="block text-xs font-medium text-[#777777] mb-1">Mission Section Title</label>
                <input
                  value={aboutPage.missionTitle}
                  onChange={(e) => updateAboutPage({ missionTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#777777] mb-1">Mission Rich Content</label>
                <RichTextEditor
                  value={aboutPage.missionContent}
                  onChange={(val) => updateAboutPage({ missionContent: val })}
                  minHeight="160px"
                />
              </div>
              <ImageUploadField
                label={uploadingImageKey === 'mission' ? 'Uploading Mission Image to Cloudinary...' : 'Mission Section Feature Image'}
                currentUrl={aboutPage.missionImageUrl}
                onFileSelect={(f) => {
                  if (f) {
                    handleAboutImageUpload(f, 'mission', (uploaded) =>
                      updateAboutPage({
                        missionImageUrl: uploaded.url,
                        missionImagePublicId: uploaded.publicId || '',
                      })
                    );
                  }
                }}
                onRemove={() => updateAboutPage({ missionImageUrl: '', missionImagePublicId: '' })}
              />
            </div>

            <div className="pt-4 border-t border-[#DCDDDF] space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#17191D]">3. Vision &amp; Objectives</h2>
              <div>
                <label className="block text-xs font-medium text-[#777777] mb-1">Vision Heading</label>
                <input
                  value={aboutPage.visionTitle}
                  onChange={(e) => updateAboutPage({ visionTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#777777] mb-1">Vision Content</label>
                <RichTextEditor
                  value={aboutPage.visionContent}
                  onChange={(val) => updateAboutPage({ visionContent: val })}
                  minHeight="150px"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#DCDDDF] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-[#17191D]">4. Institutional Statistics &amp; Highlights</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateAboutPage((prev) => ({
                      ...prev,
                      highlights: [...(prev.highlights || []), { label: '', value: '' }],
                    }))
                  }
                  className="btn-surface inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Highlight
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {(aboutPage.highlights || []).map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-white/70 flex gap-2 items-center">
                    <input
                      placeholder="Value (e.g. 100%)"
                      value={item.value || ''}
                      onChange={(e) => {
                        const next = [...aboutPage.highlights];
                        next[idx] = { ...next[idx], value: e.target.value };
                        updateAboutPage({ highlights: next });
                      }}
                      className="w-28 px-3 py-1.5 text-xs rounded-xl glass-input font-semibold"
                    />
                    <input
                      placeholder="Label"
                      value={item.label || ''}
                      onChange={(e) => {
                        const next = [...aboutPage.highlights];
                        next[idx] = { ...next[idx], label: e.target.value };
                        updateAboutPage({ highlights: next });
                      }}
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl glass-input"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateAboutPage({
                          highlights: aboutPage.highlights.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#DCDDDF] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-[#17191D]">5. Core Values</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateAboutPage((prev) => ({
                      ...prev,
                      coreValues: [...(prev.coreValues || []), { title: '', description: '' }],
                    }))
                  }
                  className="btn-surface inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Core Value
                </button>
              </div>
              {(aboutPage.coreValues || []).map((val, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/70 space-y-2">
                  <div className="flex gap-2">
                    <input
                      placeholder="Value Title"
                      value={val.title || ''}
                      onChange={(e) => {
                        const next = [...aboutPage.coreValues];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updateAboutPage({ coreValues: next });
                      }}
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl glass-input font-medium"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateAboutPage({
                          coreValues: aboutPage.coreValues.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Description"
                    value={val.description || ''}
                    onChange={(e) => {
                      const next = [...aboutPage.coreValues];
                      next[idx] = { ...next[idx], description: e.target.value };
                      updateAboutPage({ coreValues: next });
                    }}
                    className="w-full px-3 py-1.5 text-xs rounded-xl glass-input"
                  />
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#DCDDDF] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-[#17191D]">6. Research &amp; Academic Focus Areas</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateAboutPage((prev) => ({
                      ...prev,
                      focusAreas: [...(prev.focusAreas || []), { title: '', description: '' }],
                    }))
                  }
                  className="btn-surface inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Focus Area
                </button>
              </div>
              {(aboutPage.focusAreas || []).map((area, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/70 space-y-2">
                  <div className="flex gap-2">
                    <input
                      placeholder="Focus Area Title"
                      value={area.title || ''}
                      onChange={(e) => {
                        const next = [...aboutPage.focusAreas];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updateAboutPage({ focusAreas: next });
                      }}
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl glass-input font-medium"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateAboutPage({
                          focusAreas: aboutPage.focusAreas.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Description"
                    value={area.description || ''}
                    onChange={(e) => {
                      const next = [...aboutPage.focusAreas];
                      next[idx] = { ...next[idx], description: e.target.value };
                      updateAboutPage({ focusAreas: next });
                    }}
                    className="w-full px-3 py-1.5 text-xs rounded-xl glass-input"
                  />
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#DCDDDF] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#17191D]">7. Additional Custom Sections (Ordered)</h2>
                  <p className="text-xs text-[#777777]">Add bespoke editorial sections, reorder display order, and attach images.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateAboutPage((prev) => ({
                      ...prev,
                      sections: [
                        ...(prev.sections || []),
                        { title: '', content: '', imageUrl: '', imagePublicId: '', order: (prev.sections || []).length },
                      ],
                    }))
                  }
                  className="btn-surface inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Section
                </button>
              </div>
              {(aboutPage.sections || []).map((sec, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#F7F6F3] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#256FA3]">
                      Section #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        className="p-1.5 rounded-lg bg-white text-[#17191D] disabled:opacity-40"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === aboutPage.sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        className="p-1.5 rounded-lg bg-white text-[#17191D] disabled:opacity-40"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateAboutPage({
                            sections: aboutPage.sections.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-700"
                        title="Remove Section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    placeholder="Section Title"
                    value={sec.title || ''}
                    onChange={(e) => {
                      const next = [...aboutPage.sections];
                      next[idx] = { ...next[idx], title: e.target.value };
                      updateAboutPage({ sections: next });
                    }}
                    className="w-full px-3.5 py-2 text-sm rounded-xl glass-input font-medium"
                  />
                  <RichTextEditor
                    value={sec.content || ''}
                    onChange={(val) => {
                      const next = [...aboutPage.sections];
                      next[idx] = { ...next[idx], content: val };
                      updateAboutPage({ sections: next });
                    }}
                    minHeight="130px"
                  />
                  <ImageUploadField
                    label={
                      uploadingImageKey === `sec-${idx}`
                        ? 'Uploading Section Image to Cloudinary...'
                        : 'Optional Section Image'
                    }
                    currentUrl={sec.imageUrl || ''}
                    onFileSelect={(f) => {
                      if (f) {
                        handleAboutImageUpload(f, `sec-${idx}`, (uploaded) => {
                          const next = [...aboutPage.sections];
                          next[idx] = {
                            ...next[idx],
                            imageUrl: uploaded.url,
                            imagePublicId: uploaded.publicId || '',
                          };
                          updateAboutPage({ sections: next });
                        });
                      }
                    }}
                    onRemove={() => {
                      const next = [...aboutPage.sections];
                      next[idx] = { ...next[idx], imageUrl: '', imagePublicId: '' };
                      updateAboutPage({ sections: next });
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#DCDDDF] flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#17191D]">
                <input
                  type="checkbox"
                  checked={aboutPage.showGallery}
                  onChange={(e) => updateAboutPage({ showGallery: e.target.checked })}
                />
                Show Institute Visual Gallery on Public About Page
              </label>
              <AdminActionButton
                type="button"
                loading={saving}
                loadingText="Saving"
                icon={Save}
                onClick={handleSave}
              >
                Save About Page
              </AdminActionButton>
            </div>
          </div>
        ) : activeKey === 'faqs' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#17191D]">FAQ Items</h2>
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({
                    ...s,
                    pages: {
                      ...s.pages,
                      faqs: [...(s.pages.faqs || []), { category: 'General', question: '', answer: '' }],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#256FA3]/55 text-xs font-semibold text-[#17191D]"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>
            </div>
            {(settings.pages?.faqs || []).map((faq, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-white/60 space-y-2">
                <div className="flex gap-2">
                  <input
                    placeholder="Category"
                    value={faq.category}
                    onChange={(e) => {
                      const next = [...settings.pages.faqs];
                      next[idx].category = e.target.value;
                      setSettings({ ...settings, pages: { ...settings.pages, faqs: next } });
                    }}
                    className="w-40 px-3 py-1.5 text-xs rounded-xl glass-input"
                  />
                  <input
                    placeholder="Question"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...settings.pages.faqs];
                      next[idx].question = e.target.value;
                      setSettings({ ...settings, pages: { ...settings.pages, faqs: next } });
                    }}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl glass-input"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = settings.pages.faqs.filter((_, i) => i !== idx);
                      setSettings({ ...settings, pages: { ...settings.pages, faqs: next } });
                    }}
                    className="p-1.5 text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Answer"
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...settings.pages.faqs];
                    next[idx].answer = e.target.value;
                    setSettings({ ...settings, pages: { ...settings.pages, faqs: next } });
                  }}
                  className="w-full px-3 py-1.5 text-xs rounded-xl glass-input"
                />
              </div>
            ))}
          </div>
        ) : (
          <RichTextEditor
            value={settings.pages?.[activeKey] || ''}
            onChange={(val) =>
              setSettings((s) => ({
                ...s,
                pages: { ...s.pages, [activeKey]: val },
              }))
            }
            minHeight="320px"
          />
        )}
      </div>
    </div>
  );
};

/* ==================== SEO SETTINGS ==================== */
export const AdminSeoSettingsPage = () => {
  const { refreshSite } = useSite();
  const [seo, setSeo] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });

  useEffect(() => {
    api.get('/admin/settings').then((r) => {
      const s = r.data.data.seo || {};
      setSeo({
        siteTitle: htmlToPlainText(s.siteTitle || ''),
        metaDescription: htmlToPlainText(s.metaDescription || ''),
        keywords: htmlToPlainText(s.keywords || ''),
        canonicalBaseUrl: s.canonicalBaseUrl || '',
        ogImageUrl: s.ogImageUrl || '',
      });
    });
  }, []);

  if (!seo) return <div className="p-6 glass-surface rounded-3xl">Loading SEO settings...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback({ type: 'success', text: '' });
    try {
      await api.put('/admin/settings', { seo });
      await refreshSite();
      setFeedback({ type: 'success', text: 'SEO configuration updated cleanly.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Technical SEO Settings</h1>
      </div>
      <FeedbackBanner feedback={feedback} />

      <form onSubmit={handleSave} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div>
          <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Default Site Title</label>
          <input
            value={seo.siteTitle || ''}
            onChange={(e) => setSeo({ ...seo, siteTitle: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Default Meta Description</label>
          <textarea
            rows={3}
            value={seo.metaDescription || ''}
            onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Global Keywords</label>
          <input
            value={seo.keywords || ''}
            onChange={(e) => setSeo({ ...seo, keywords: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Canonical Base URL</label>
          <input
            value={seo.canonicalBaseUrl || ''}
            onChange={(e) => setSeo({ ...seo, canonicalBaseUrl: e.target.value })}
            className="w-full px-3.5 py-2 text-sm font-mono rounded-2xl glass-input"
          />
        </div>

        <AdminActionButton type="submit" loading={saving} loadingText="Saving" icon={Save}>
          Save SEO Settings
        </AdminActionButton>
      </form>

      <div className="glass-surface rounded-3xl p-5 space-y-2 text-xs shadow-editorial-sm">
        <h2 className="font-semibold text-[#17191D] uppercase tracking-wider">Search Indexing Endpoints</h2>
        <div className="flex flex-wrap gap-4 pt-1">
          <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#256FA3] font-semibold hover:underline font-mono">
            /sitemap.xml <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a href="/robots.txt" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#256FA3] font-semibold hover:underline font-mono">
            /robots.txt <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

/* ==================== CLOUDINARY MEDIA LIBRARY ==================== */
const MEDIA_FOLDERS = [
  { key: '', label: 'All Folders' },
  { key: 'logo', label: 'Logo' },
  { key: 'homepage', label: 'Homepage' },
  { key: 'blogs', label: 'Blogs' },
  { key: 'research-papers', label: 'Research Papers' },
  { key: 'authors', label: 'Authors' },
  { key: 'editorial-board', label: 'Editorial Board' },
  { key: 'journals', label: 'Journals' },
  { key: 'events', label: 'Events' },
  { key: 'announcements', label: 'Announcements' },
  { key: 'gallery', label: 'Gallery' },
];

export const AdminMediaLibraryPage = () => {
  const { toast } = useToast();
  const [assets, setAssets] = useState([]);
  const [folderFilter, setFolderFilter] = useState('');
  const [uploadFolder, setUploadFolder] = useState('gallery');
  const [uploadFile, setUploadFile] = useState(null);
  const [altText, setAltText] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const load = (folder = folderFilter) =>
    api.get('/admin/media', { params: { folder } }).then((r) => setAssets(r.data.data || []));

  useEffect(() => {
    load(folderFilter);
  }, [folderFilter]);

  const handleDirectUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || uploading) return;
    setUploading(true);
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('folder', uploadFolder);
      fd.append('altText', altText);
      await api.post('/admin/media', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setUploadFile(null);
      setAltText('');
      setProgress(0);
      toast.success(`Uploaded to Cloudinary folder research-platform/${uploadFolder}.`, 'Media Uploaded');
      load(folderFilter);
    } catch (err) {
      toast.error(getErrorMessage(err), 'Upload Failed');
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">
          Cloudinary Media &amp; Document Library
        </h1>
        <p className="text-xs text-[#777777] mt-0.5">
          All uploaded images and research PDFs are hosted in Cloudinary with automatic format and quality optimization.
        </p>
      </div>

      {/* Direct Cloudinary Upload Widget */}
      <form onSubmit={handleDirectUpload} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Target Cloudinary Folder</label>
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            >
              {MEDIA_FOLDERS.filter((f) => f.key).map((f) => (
                <option key={f.key} value={f.key}>
                  research-platform/{f.key}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">SEO Alt Text</label>
            <input
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive alt text for accessibility & SEO"
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
        </div>
        <ImageUploadField
          label="Select Image to Upload"
          file={uploadFile}
          onFileSelect={setUploadFile}
          onRemove={() => setUploadFile(null)}
          progress={progress}
        />
        <AdminActionButton
          type="submit"
          loading={uploading}
          disabled={!uploadFile}
          loadingText="Uploading"
          icon={Upload}
        >
          Upload to Cloudinary
        </AdminActionButton>
      </form>

      {/* Folder Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {MEDIA_FOLDERS.map((f) => (
          <button
            key={f.key || 'all'}
            type="button"
            onClick={() => setFolderFilter(f.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              folderFilter === f.key ? 'btn-accent shadow-editorial-sm' : 'glass-surface text-[#17191D]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Media Cards Grid */}
      {assets.length === 0 ? (
        <div className="glass-surface rounded-3xl p-10 text-center text-sm text-[#777777]">
          No assets found in this folder.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((a) => (
            <div key={a._id} className="glass-surface-strong rounded-3xl overflow-hidden flex flex-col justify-between shadow-editorial-sm">
              <div>
                {a.resourceType === 'image' ? (
                  <SmartImage
                    src={a.url}
                    alt={a.altText || a.originalName}
                    width={500}
                    className="w-full h-40 object-cover"
                  />
                ) : (
                  <div className="w-full h-40 bg-[#256FA3]/35 flex flex-col items-center justify-center text-[#17191D]">
                    <FileText className="w-9 h-9 mb-1" />
                    <span className="text-xs font-mono uppercase">{a.resourceType}</span>
                  </div>
                )}
                <div className="p-4 space-y-1 text-xs">
                  <div className="font-semibold text-[#17191D] truncate">{a.originalName}</div>
                  <div className="flex items-center justify-between text-[11px] text-[#777777]">
                    <span className="px-2 py-0.5 rounded-full bg-[#256FA3]/45 text-[#17191D] font-mono">
                      {a.folder || 'general'}
                    </span>
                    <span className="font-mono">{Math.round((a.sizeBytes || 0) / 1024)} KB</span>
                  </div>
                  <div className="text-[10px] font-mono text-[#777777] truncate">
                    {a.storage} &bull; {a.publicId}
                  </div>
                </div>
              </div>
              <div className="px-4 pb-4 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const target = a.resourceType === 'image' ? optimizeCloudinaryUrl(a.url, { width: 1000 }) : resolveAssetUrl(a.url);
                    navigator.clipboard.writeText(target);
                    toast.success('Copied optimized URL to clipboard.', 'Copied');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white font-semibold"
                >
                  <Copy className="w-3 h-3" /> Copy URL
                </button>
                <a
                  href={resolveAssetUrl(a.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-full bg-white/80 hover:bg-white font-semibold"
                >
                  Open
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm('Permanently delete this asset from Cloudinary?')) {
                      try {
                        await api.delete(`/admin/media/${a._id}`);
                        toast.success('Asset deleted from Cloudinary.', 'Deleted');
                        load(folderFilter);
                      } catch (err) {
                        toast.error(getErrorMessage(err), 'Delete Failed');
                      }
                    }
                  }}
                  className="p-1.5 rounded-xl bg-rose-100/80 text-rose-700 hover:bg-rose-200"
                  title="Delete from Cloudinary"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ==================== WEBSITE SETTINGS (WITH LOGO, BANNER & GALLERY) ==================== */
export const AdminWebsiteSettingsPage = () => {
  const { refreshSite } = useSite();
  const [form, setForm] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [galleryFile, setGalleryFile] = useState(null);
  const [galleryCaption, setGalleryCaption] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingAsset, setUploadingAsset] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });

  const hydrateSettings = (raw) => ({
    ...raw,
    organizationName: htmlToPlainText(raw.organizationName || ''),
    shortName: htmlToPlainText(raw.shortName || ''),
    tagline: htmlToPlainText(raw.tagline || ''),
    description: htmlToPlainText(raw.description || ''),
    address: htmlToPlainText(raw.address || ''),
    hero: {
      ...(raw.hero || {}),
      heading: htmlToPlainText(raw.hero?.heading || ''),
      subheading: htmlToPlainText(raw.hero?.subheading || ''),
    },
    footer: {
      description: htmlToPlainText(raw.footer?.description || ''),
      copyrightText: htmlToPlainText(raw.footer?.copyrightText || ''),
      showSocialLinks: raw.footer?.showSocialLinks !== false,
      showContactInfo: raw.footer?.showContactInfo !== false,
      publicationLinks: Array.isArray(raw.footer?.publicationLinks) ? raw.footer.publicationLinks : [],
      resourceLinks: Array.isArray(raw.footer?.resourceLinks) ? raw.footer.resourceLinks : [],
    },
  });

  useEffect(() => {
    api.get('/admin/settings').then((r) => setForm(hydrateSettings(r.data.data)));
  }, []);

  if (!form) return <div className="p-6 glass-surface rounded-3xl">Loading settings...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback({ type: 'success', text: '' });
    try {
      const res = await api.put('/admin/settings', {
        organizationName: form.organizationName,
        shortName: form.shortName,
        tagline: form.tagline,
        description: form.description,
        email: form.email,
        phone: form.phone,
        address: form.address,
        socialLinks: form.socialLinks,
        hero: form.hero,
        footer: form.footer,
        analytics: form.analytics,
      });
      if (res.data?.data) setForm(hydrateSettings(res.data.data));
      await refreshSite();
      setFeedback({ type: 'success', text: 'Website & footer settings saved and synced globally.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const uploadBrandingAsset = async (assetKey, endpoint, fieldName, file, extra = {}) => {
    if (!file || uploadingAsset) return;
    setUploadingAsset(assetKey);
    setUploadProgress(0);
    setFeedback({ type: 'success', text: '' });
    try {
      const fd = new FormData();
      fd.append(fieldName, file);
      Object.entries(extra).forEach(([k, v]) => fd.append(k, v));
      const res = await api.post(endpoint, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setForm(hydrateSettings(res.data.data));
      await refreshSite();
      setLogoFile(null);
      setBannerFile(null);
      setGalleryFile(null);
      setGalleryCaption('');
      setUploadProgress(0);
      setFeedback({ type: 'success', text: 'Asset uploaded to Cloudinary and applied sitewide.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
      setUploadProgress(0);
    } finally {
      setUploadingAsset('');
    }
  };

  const updateFooterLink = (listKey, idx, field, value) => {
    const next = [...(form.footer?.[listKey] || [])];
    next[idx] = { ...next[idx], [field]: value };
    setForm({ ...form, footer: { ...form.footer, [listKey]: next } });
  };

  const addFooterLink = (listKey) => {
    const next = [...(form.footer?.[listKey] || []), { label: '', to: '/' }];
    setForm({ ...form, footer: { ...form.footer, [listKey]: next } });
  };

  const removeFooterLink = (listKey, idx) => {
    const next = (form.footer?.[listKey] || []).filter((_, i) => i !== idx);
    setForm({ ...form, footer: { ...form.footer, [listKey]: next } });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Website, Global Logo &amp; Footer Settings</h1>
        <p className="text-xs text-[#777777] mt-0.5">
          Changes here automatically update the global header, footer, branding assets, and contact details.
        </p>
      </div>
      <FeedbackBanner feedback={feedback} />

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
          <div className="p-3.5 rounded-2xl bg-[#F7F6F3] flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#777777]">Active Header Preview</span>
            <BrandLogo
              logoUrl={form.logoUrl}
              orgName={form.shortName === 'MPRI' ? 'Meridian Press' : form.organizationName || 'Meridian Press'}
              subtitle="Research Institute"
              size="preview"
            />
          </div>
          <ImageUploadField
            label="Global Website Logo (Cloudinary: research-platform/logo)"
            currentUrl={form.logoUrl}
            file={logoFile}
            onFileSelect={setLogoFile}
            onRemove={async () => {
              const res = await api.delete('/admin/settings/logo');
              setForm(hydrateSettings(res.data.data));
              await refreshSite();
              setFeedback({ type: 'success', text: 'Custom logo removed. Default brand mark restored.' });
            }}
            progress={uploadingAsset === 'logo' ? uploadProgress : 0}
          />
          {logoFile && (
            <AdminActionButton
              type="button"
              loading={uploadingAsset === 'logo'}
              loadingText="Uploading Logo"
              icon={Upload}
              onClick={() => uploadBrandingAsset('logo', '/admin/settings/logo', 'logo', logoFile)}
            >
              Upload &amp; Apply Global Logo
            </AdminActionButton>
          )}
        </div>

        <div className="glass-surface-strong rounded-3xl p-6 space-y-3 shadow-editorial">
          <ImageUploadField
            label="Homepage Hero Banner (Cloudinary: research-platform/homepage)"
            currentUrl={form.hero?.bannerImageUrl}
            file={bannerFile}
            onFileSelect={setBannerFile}
            onRemove={async () => {
              const res = await api.delete('/admin/settings/banner');
              setForm(hydrateSettings(res.data.data));
              await refreshSite();
              setFeedback({ type: 'success', text: 'Homepage banner removed from Cloudinary.' });
            }}
            progress={uploadingAsset === 'banner' ? uploadProgress : 0}
          />
          {bannerFile && (
            <AdminActionButton
              type="button"
              loading={uploadingAsset === 'banner'}
              loadingText="Uploading Banner"
              icon={Upload}
              onClick={() => uploadBrandingAsset('banner', '/admin/settings/banner', 'banner', bannerFile)}
            >
              Upload Banner Now
            </AdminActionButton>
          )}
        </div>
      </div>

      {/* Website Gallery Manager */}
      <div className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <h2 className="font-serif text-lg font-semibold text-[#17191D]">
          Website Gallery Images (Cloudinary: research-platform/gallery)
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 items-end">
          <ImageUploadField
            label="Add Gallery Photo"
            file={galleryFile}
            onFileSelect={setGalleryFile}
            onRemove={() => setGalleryFile(null)}
            progress={uploadProgress}
          />
          <div className="space-y-3">
            <input
              value={galleryCaption}
              onChange={(e) => setGalleryCaption(e.target.value)}
              placeholder="Caption & Alt Text"
              className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
            />
            <AdminActionButton
              type="button"
              loading={uploadingAsset === 'gallery'}
              disabled={!galleryFile}
              loadingText="Uploading"
              icon={Upload}
              onClick={() =>
                uploadBrandingAsset('gallery', '/admin/settings/gallery', 'image', galleryFile, {
                  caption: galleryCaption,
                  alt: galleryCaption,
                })
              }
            >
              Add to Gallery
            </AdminActionButton>
          </div>
        </div>
        {form.gallery?.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            {form.gallery.map((g) => (
              <div key={g._id} className="glass-surface rounded-2xl overflow-hidden relative">
                <SmartImage src={g.url} alt={g.alt || g.caption} width={400} className="w-full h-28 object-cover" />
                <div className="p-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate text-[#777777]">{g.caption || 'Gallery image'}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await api.delete(`/admin/settings/gallery/${g._id}`);
                        setForm(hydrateSettings(res.data.data));
                        await refreshSite();
                        setFeedback({ type: 'success', text: 'Gallery image removed.' });
                      } catch (err) {
                        setFeedback({ type: 'error', text: getErrorMessage(err) });
                      }
                    }}
                    className="p-1 rounded-lg bg-rose-100 text-rose-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Text & Links Settings Form */}
      <form onSubmit={handleSave} className="glass-surface-strong rounded-3xl p-6 space-y-5 shadow-editorial">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Organization Name</label>
            <input
              value={form.organizationName || ''}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Short Name / Acronym</label>
            <input
              value={form.shortName || ''}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Contact Email</label>
            <input
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Contact Phone</label>
            <input
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Office Address</label>
            <input
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Organization Description</label>
            <textarea
              rows={2}
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
        </div>

        <div className="pt-2 space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#17191D]">Homepage Hero Content</h2>
          <input
            placeholder="Hero Heading"
            value={form.hero?.heading || ''}
            onChange={(e) => setForm({ ...form, hero: { ...form.hero, heading: e.target.value } })}
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <textarea
            rows={2}
            placeholder="Hero Subheading"
            value={form.hero?.subheading || ''}
            onChange={(e) => setForm({ ...form, hero: { ...form.hero, subheading: e.target.value } })}
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>

        <div className="pt-2 grid sm:grid-cols-2 gap-3">
          <input
            placeholder="ORCID URL"
            value={form.socialLinks?.orcid || ''}
            onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, orcid: e.target.value } })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="LinkedIn URL"
            value={form.socialLinks?.linkedin || ''}
            onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="X / Twitter URL"
            value={form.socialLinks?.twitter || ''}
            onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, twitter: e.target.value } })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="Google Scholar URL"
            value={form.socialLinks?.googleScholar || ''}
            onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, googleScholar: e.target.value } })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>

        {/* Footer Settings Section */}
        <div className="pt-5 border-t border-[#DCDDDF] space-y-4">
          <h2 className="font-serif text-lg font-semibold text-[#17191D]">Footer Configuration</h2>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Footer Description</label>
            <textarea
              rows={2}
              value={form.footer?.description || ''}
              onChange={(e) => setForm({ ...form, footer: { ...form.footer, description: e.target.value } })}
              placeholder="Short description displayed below the footer logo"
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Custom Copyright Text (optional)</label>
            <input
              value={form.footer?.copyrightText || ''}
              onChange={(e) => setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })}
              placeholder={`Leave blank for default: © ${new Date().getFullYear()} ${form.organizationName || 'Meridian Press'}. All rights reserved.`}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-medium text-[#17191D]">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.footer?.showSocialLinks !== false}
                onChange={(e) => setForm({ ...form, footer: { ...form.footer, showSocialLinks: e.target.checked } })}
              />
              Show Social Media Links in Footer
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.footer?.showContactInfo !== false}
                onChange={(e) => setForm({ ...form, footer: { ...form.footer, showContactInfo: e.target.checked } })}
              />
              Show Institutional Contact Info in Footer
            </label>
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#F7F6F3] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-[#17191D]">Publications Column Links</span>
                <button
                  type="button"
                  onClick={() => addFooterLink('publicationLinks')}
                  className="btn-surface inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px]"
                >
                  <Plus className="w-3 h-3" /> Add Link
                </button>
              </div>
              {(form.footer?.publicationLinks || []).map((lnk, idx) => (
                <div key={idx} className="flex gap-1.5 items-center">
                  <input
                    placeholder="Label"
                    value={lnk.label || ''}
                    onChange={(e) => updateFooterLink('publicationLinks', idx, 'label', e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-xl glass-input"
                  />
                  <input
                    placeholder="/route"
                    value={lnk.to || ''}
                    onChange={(e) => updateFooterLink('publicationLinks', idx, 'to', e.target.value)}
                    className="w-28 px-2.5 py-1.5 text-xs font-mono rounded-xl glass-input"
                  />
                  <button
                    type="button"
                    onClick={() => removeFooterLink('publicationLinks', idx)}
                    className="p-1 text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F6F3] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-[#17191D]">Author Resources Column Links</span>
                <button
                  type="button"
                  onClick={() => addFooterLink('resourceLinks')}
                  className="btn-surface inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px]"
                >
                  <Plus className="w-3 h-3" /> Add Link
                </button>
              </div>
              {(form.footer?.resourceLinks || []).map((lnk, idx) => (
                <div key={idx} className="flex gap-1.5 items-center">
                  <input
                    placeholder="Label"
                    value={lnk.label || ''}
                    onChange={(e) => updateFooterLink('resourceLinks', idx, 'label', e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-xl glass-input"
                  />
                  <input
                    placeholder="/route"
                    value={lnk.to || ''}
                    onChange={(e) => updateFooterLink('resourceLinks', idx, 'to', e.target.value)}
                    className="w-28 px-2.5 py-1.5 text-xs font-mono rounded-xl glass-input"
                  />
                  <button
                    type="button"
                    onClick={() => removeFooterLink('resourceLinks', idx)}
                    className="p-1 text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <AdminActionButton type="submit" loading={saving} loadingText="Saving" icon={Save}>
          Save Website &amp; Footer Settings
        </AdminActionButton>
      </form>
    </div>
  );
};

/* ==================== ADMIN PROFILE & SECURITY ==================== */
export const AdminProfilePage = () => {
  const { admin, setAdmin } = useAuth();
  const [profile, setProfile] = useState({ name: admin?.name || '', title: admin?.title || '', bio: admin?.bio || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [logs, setLogs] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });

  useEffect(() => {
    api.get('/admin/activity-logs?limit=25').then((r) => setLogs(r.data.data || []));
  }, []);

  const handleProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setFeedback({ type: 'success', text: '' });
    try {
      const res = await api.put('/admin/auth/profile', profile);
      setAdmin(res.data.data.admin);
      setFeedback({ type: 'success', text: 'Admin profile updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (savingPassword) return;
    setSavingPassword(true);
    setFeedback({ type: 'success', text: '' });
    try {
      const res = await api.put('/admin/auth/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setFeedback({ type: 'success', text: res.data.message || 'Password updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Admin Profile &amp; Security</h1>
      </div>
      <FeedbackBanner feedback={feedback} />

      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={handleProfile} className="glass-surface-strong rounded-3xl p-6 space-y-3 shadow-editorial">
          <h2 className="font-serif text-lg font-semibold text-[#17191D]">Editorial Profile</h2>
          <input
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            placeholder="Display Name"
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            value={profile.title}
            onChange={(e) => setProfile({ ...profile, title: e.target.value })}
            placeholder="Editorial Title"
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            placeholder="Bio"
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <AdminActionButton type="submit" loading={savingProfile} loadingText="Updating" icon={Save}>
            Update Profile
          </AdminActionButton>
        </form>

        <form onSubmit={handlePassword} className="glass-surface-strong rounded-3xl p-6 space-y-3 shadow-editorial">
          <h2 className="font-serif text-lg font-semibold text-[#17191D]">Change Password</h2>
          <input
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            placeholder="Current Password"
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            type="password"
            required
            minLength={8}
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            placeholder="New Password (min 8 chars)"
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <AdminActionButton type="submit" loading={savingPassword} loadingText="Changing" icon={Save}>
            Change Password
          </AdminActionButton>
        </form>
      </div>

      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h2 className="font-serif text-lg font-semibold text-[#17191D] mb-3">Security &amp; Activity Audit Log</h2>
        <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
          {logs.map((l) => (
            <div key={l._id} className="p-3 rounded-2xl bg-white/55 flex justify-between gap-4">
              <div>
                <span className="font-mono font-semibold text-[#17191D]">{l.action}</span> — {l.details}
              </div>
              <span className="text-[#777777] shrink-0">{formatDate(l.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
