import React, { useEffect, useState } from 'react';
import { Edit3, ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import RichTextEditor from '../../components/common/RichTextEditor';
import ImageUploadField from '../../components/common/ImageUploadField';
import AdminActionButton from '../../components/admin/AdminActionButton';
import ActionMenu from '../../components/admin/ActionMenu';
import { useToast } from '../../context/ToastContext';
import { htmlToPlainText } from '../../utils/format';

const AdminJournalsPage = () => {
  const { toast } = useToast();
  const [journals, setJournals] = useState([]);
  const [board, setBoard] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    abbreviation: '',
    issn: '',
    publicationFrequency: 'Quarterly',
    description: '',
    researchScope: '',
    guidelines: '',
    editorialBoard: [],
    volumes: [],
    coverImageUrl: '',
  });

  const load = () =>
    Promise.all([api.get('/admin/journals'), api.get('/admin/editorial-board?all=true')]).then(
      ([jRes, bRes]) => {
        setJournals(jRes.data.data || []);
        setBoard(bRes.data.data || []);
      }
    );

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setCoverFile(null);
    setRemoveCover(false);
    setUploadProgress(0);
    setForm({
      name: '',
      abbreviation: '',
      issn: '',
      publicationFrequency: 'Quarterly',
      description: '',
      researchScope: '',
      guidelines: '',
      editorialBoard: [],
      volumes: [],
      coverImageUrl: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.name.trim() || !form.abbreviation.trim()) {
      toast.error('Journal name and abbreviation are required.', 'Validation Error');
      return;
    }
    setSaving(true);
    setUploadProgress(0);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('abbreviation', form.abbreviation);
      fd.append('issn', form.issn);
      fd.append('publicationFrequency', form.publicationFrequency);
      fd.append('description', form.description);
      fd.append('researchScope', form.researchScope);
      fd.append('guidelines', form.guidelines);
      fd.append('editorialBoard', JSON.stringify(form.editorialBoard));
      fd.append('volumes', JSON.stringify(form.volumes || []));
      if (removeCover) fd.append('removeCoverImage', 'true');
      if (coverFile) fd.append('coverImage', coverFile);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      };

      if (editingId) {
        await api.put(`/admin/journals/${editingId}`, fd, config);
        toast.success('Journal updated cleanly.', 'Journal Updated');
      } else {
        await api.post('/admin/journals', fd, config);
        toast.success('Journal created cleanly.', 'Journal Created');
      }
      resetForm();
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Journal Save Failed');
      setUploadProgress(0);
    } finally {
      setSaving(false);
    }
  };

  const toggleBoardMember = (id) => {
    setForm((prev) => ({
      ...prev,
      editorialBoard: prev.editorialBoard.includes(id)
        ? prev.editorialBoard.filter((x) => x !== id)
        : [...prev.editorialBoard, id],
    }));
  };

  const addVolume = () => {
    setForm((prev) => ({
      ...prev,
      volumes: [
        ...prev.volumes,
        {
          volumeNumber: `Vol. ${prev.volumes.length + 1}`,
          year: new Date().getFullYear(),
          issues: [{ issueNumber: 'Issue 1', title: '', publishedAt: new Date().toISOString().slice(0, 10) }],
        },
      ],
    }));
  };

  const addIssue = (vIdx) => {
    setForm((prev) => ({
      ...prev,
      volumes: prev.volumes.map((v, i) =>
        i === vIdx
          ? {
              ...v,
              issues: [
                ...(v.issues || []),
                { issueNumber: `Issue ${(v.issues || []).length + 1}`, title: '', publishedAt: new Date().toISOString().slice(0, 10) },
              ],
            }
          : v
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Academic Journals Management</h1>
      </div>

      <form onSubmit={handleSubmit} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#777777] mb-1">Journal Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">Abbreviation *</label>
            <input
              required
              value={form.abbreviation}
              onChange={(e) => setForm({ ...form, abbreviation: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">ISSN</label>
            <input
              value={form.issn}
              onChange={(e) => setForm({ ...form, issn: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">Frequency</label>
            <input
              value={form.publicationFrequency}
              onChange={(e) => setForm({ ...form, publicationFrequency: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
        </div>

        <ImageUploadField
          label="Journal Cover Image (Cloudinary: research-platform/journals)"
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

        <div>
          <label className="block text-xs font-semibold text-[#777777] mb-1">Description *</label>
          <RichTextEditor
            value={form.description}
            onChange={(val) => setForm((f) => ({ ...f, description: val }))}
            minHeight="110px"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">Research Scope</label>
            <RichTextEditor
              value={form.researchScope}
              onChange={(val) => setForm((f) => ({ ...f, researchScope: val }))}
              minHeight="110px"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">Author Guidelines</label>
            <RichTextEditor
              value={form.guidelines}
              onChange={(val) => setForm((f) => ({ ...f, guidelines: val }))}
              minHeight="110px"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#777777] mb-1">Assign Editorial Board Members</label>
          <div className="flex flex-wrap gap-2">
            {board.map((m) => (
              <label
                key={m._id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-white/75 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={form.editorialBoard.includes(m._id)}
                  onChange={() => toggleBoardMember(m._id)}
                />
                {m.name}
              </label>
            ))}
          </div>
        </div>

        {/* Visual Volumes & Issues Builder */}
        <div className="pt-2 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#777777] uppercase tracking-wider">
              Volumes &amp; Issues
            </label>
            <button
              type="button"
              onClick={addVolume}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#256FA3]/55 text-xs font-semibold text-[#17191D]"
            >
              <Plus className="w-3.5 h-3.5" /> Add Volume
            </button>
          </div>
          {form.volumes.map((vol, vIdx) => (
            <div key={vIdx} className="p-4 rounded-2xl bg-white/60 space-y-2.5">
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  placeholder="Volume (e.g. Vol. 4)"
                  value={vol.volumeNumber}
                  onChange={(e) => {
                    const next = [...form.volumes];
                    next[vIdx].volumeNumber = e.target.value;
                    setForm({ ...form, volumes: next });
                  }}
                  className="px-3 py-1.5 text-xs rounded-xl glass-input w-36"
                />
                <input
                  type="number"
                  placeholder="Year"
                  value={vol.year}
                  onChange={(e) => {
                    const next = [...form.volumes];
                    next[vIdx].year = Number(e.target.value);
                    setForm({ ...form, volumes: next });
                  }}
                  className="px-3 py-1.5 text-xs rounded-xl glass-input w-24"
                />
                <button
                  type="button"
                  onClick={() => addIssue(vIdx)}
                  className="text-xs font-semibold text-[#256FA3] hover:underline ml-auto"
                >
                  + Add Issue
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, volumes: form.volumes.filter((_, i) => i !== vIdx) })
                  }
                  className="text-rose-700 p-1"
                  title="Remove Volume"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1.5 pl-3">
                {(vol.issues || []).map((iss, iIdx) => (
                  <div key={iIdx} className="grid sm:grid-cols-12 gap-2 items-center">
                    <input
                      placeholder="Issue #"
                      value={iss.issueNumber}
                      onChange={(e) => {
                        const next = [...form.volumes];
                        next[vIdx].issues[iIdx].issueNumber = e.target.value;
                        setForm({ ...form, volumes: next });
                      }}
                      className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-xl glass-input"
                    />
                    <input
                      placeholder="Issue Theme / Title"
                      value={iss.title}
                      onChange={(e) => {
                        const next = [...form.volumes];
                        next[vIdx].issues[iIdx].title = e.target.value;
                        setForm({ ...form, volumes: next });
                      }}
                      className="sm:col-span-5 px-2.5 py-1.5 text-xs rounded-xl glass-input"
                    />
                    <input
                      type="date"
                      value={iss.publishedAt ? new Date(iss.publishedAt).toISOString().slice(0, 10) : ''}
                      onChange={(e) => {
                        const next = [...form.volumes];
                        next[vIdx].issues[iIdx].publishedAt = e.target.value;
                        setForm({ ...form, volumes: next });
                      }}
                      className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-xl glass-input"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...form.volumes];
                        next[vIdx].issues = next[vIdx].issues.filter((_, j) => j !== iIdx);
                        setForm({ ...form, volumes: next });
                      }}
                      className="sm:col-span-1 text-rose-600 justify-self-end"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <AdminActionButton
            type="submit"
            loading={saving}
            loadingText={editingId ? 'Saving' : 'Creating'}
            icon={editingId ? Save : Plus}
          >
            {editingId ? 'Save Journal' : 'Create Journal'}
          </AdminActionButton>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn-surface px-4 py-2 rounded-full text-xs">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#777777] uppercase">
              <th className="p-3">Journal</th>
              <th className="p-3">ISSN</th>
              <th className="p-3">Frequency</th>
              <th className="p-3">Volumes</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {journals.map((j) => (
              <tr key={j._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-semibold text-[#17191D] rounded-l-2xl">
                  {j.name} <span className="font-mono text-[#777777]">({j.abbreviation})</span>
                </td>
                <td className="p-3 font-mono">{j.issn || '—'}</td>
                <td className="p-3">{j.publicationFrequency}</td>
                <td className="p-3 font-mono">{j.volumes?.length || 0}</td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      j.slug
                        ? {
                            label: 'View Journal Page',
                            icon: ExternalLink,
                            to: `/journals/${j.slug}`,
                            target: '_blank',
                          }
                        : null,
                      {
                        label: 'Edit Journal',
                        icon: Edit3,
                        onClick: () => {
                          setEditingId(j._id);
                          setCoverFile(null);
                          setRemoveCover(false);
                          setForm({
                            name: htmlToPlainText(j.name),
                            abbreviation: htmlToPlainText(j.abbreviation),
                            issn: j.issn || '',
                            publicationFrequency: j.publicationFrequency || 'Quarterly',
                            description: j.description || '',
                            researchScope: j.researchScope || '',
                            guidelines: j.guidelines || '',
                            editorialBoard: (j.editorialBoard || []).map((m) => m._id || m),
                            volumes: j.volumes || [],
                            coverImageUrl: j.coverImageUrl || '',
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        },
                      },
                      {
                        label: 'Delete Journal',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Delete journal "${j.name}"?`,
                        onClick: async () => {
                          try {
                            await api.delete(`/admin/journals/${j._id}`);
                            toast.success('Journal deleted cleanly.', 'Deleted');
                            load();
                          } catch (err) {
                            toast.error(getErrorMessage(err), 'Delete Failed');
                          }
                        },
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {journals.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#777777]">
                  No journals created yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminJournalsPage;
