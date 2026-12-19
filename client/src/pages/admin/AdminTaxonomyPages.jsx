import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import ImageUploadField from '../../components/common/ImageUploadField';
import SmartImage from '../../components/common/SmartImage';
import AdminActionButton from '../../components/admin/AdminActionButton';
import ActionMenu from '../../components/admin/ActionMenu';
import { useToast } from '../../context/ToastContext';
import { htmlToPlainText } from '../../utils/format';

const FeedbackBanner = ({ feedback }) => {
  const { toast } = useToast();
  useEffect(() => {
    if (!feedback?.text) return;
    if (feedback.type === 'error') toast.error(feedback.text);
    else toast.success(feedback.text);
  }, [feedback]);
  return null;
};

/* ==================== CATEGORIES MANAGER ==================== */
export const AdminCategoriesPage = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', icon: 'BookOpen', order: 0, isActive: true, imageUrl: '' });
  const [imageFile, setImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });

  const load = () => api.get('/admin/categories?all=true').then((r) => setItems(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm({ name: '', description: '', icon: 'BookOpen', order: 0, isActive: true, imageUrl: '' });
    setImageFile(null);
    setRemoveImage(false);
    setProgress(0);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setFeedback({ type: 'error', text: 'Category name is required.' });
      return;
    }
    setSaving(true);
    setFeedback({ type: 'success', text: '' });
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('icon', form.icon);
      fd.append('order', form.order);
      fd.append('isActive', String(form.isActive));
      if (removeImage) fd.append('removeImage', 'true');
      if (imageFile) fd.append('image', imageFile);

      const cfg = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => {
          if (ev.total) setProgress(Math.round((ev.loaded / ev.total) * 100));
        },
      };

      if (editingId) {
        await api.put(`/admin/categories/${editingId}`, fd, cfg);
        setFeedback({ type: 'success', text: 'Category updated cleanly in MongoDB & Cloudinary.' });
      } else {
        await api.post('/admin/categories', fd, cfg);
        setFeedback({ type: 'success', text: 'Category created cleanly with image stored in Cloudinary.' });
      }
      resetForm();
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
      setProgress(0);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/categories/${id}`);
      setFeedback({ type: 'success', text: 'Category deleted.' });
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="text-2xl font-semibold text-[#17191D]">Research Categories</h1>
        <p className="text-xs text-[#777777] mt-1">Manage disciplinary categories and Cloudinary cover visuals.</p>
      </div>
      <FeedbackBanner feedback={feedback} />

      <form noValidate onSubmit={handleSubmit} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-[#777777] mb-1">Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-[#777777] mb-1">Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#777777] mb-1">Icon Key</label>
            <input
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="block text-xs font-medium text-[#777777] mb-1">Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="w-full px-2.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-2 flex gap-2">
            <AdminActionButton
              type="submit"
              loading={saving}
              loadingText={editingId ? 'Updating' : 'Creating'}
              icon={editingId ? Save : Plus}
              className="flex-1 justify-center"
            >
              {editingId ? 'Update' : 'Add New'}
            </AdminActionButton>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="btn-surface p-2 rounded-full"
                title="Cancel edit"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <ImageUploadField
          label="Category Illustration (Cloudinary: research-platform/categories)"
          currentUrl={removeImage ? '' : form.imageUrl}
          file={imageFile}
          progress={progress}
          onFileSelect={(f) => {
            setImageFile(f);
            setRemoveImage(false);
          }}
          onRemove={() => {
            setImageFile(null);
            setRemoveImage(true);
            setForm((prev) => ({ ...prev, imageUrl: '' }));
          }}
        />
      </form>

      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#777777] uppercase">
              <th className="p-3">Order</th>
              <th className="p-3">Category</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Papers</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-mono rounded-l-2xl">{c.order}</td>
                <td className="p-3 font-semibold text-[#17191D]">
                  <div className="flex items-center gap-2.5">
                    {c.imageUrl && (
                      <SmartImage
                        src={c.imageUrl}
                        alt={c.name}
                        width={96}
                        className="w-9 h-9 rounded-xl object-cover shadow-editorial-sm shrink-0"
                      />
                    )}
                    <span>{c.name}</span>
                  </div>
                </td>
                <td className="p-3 font-mono text-[#777777]">{c.slug}</td>
                <td className="p-3 font-mono">{c.paperCount || 0}</td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      {
                        label: 'Edit Category',
                        icon: Edit3,
                        onClick: () => {
                          setEditingId(c._id);
                          setImageFile(null);
                          setRemoveImage(false);
                          setProgress(0);
                          setForm({
                            name: htmlToPlainText(c.name),
                            description: htmlToPlainText(c.description || ''),
                            icon: c.icon || 'BookOpen',
                            order: c.order || 0,
                            isActive: c.isActive,
                            imageUrl: c.imageUrl || '',
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        },
                      },
                      {
                        label: 'Delete Category',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Delete category "${c.name}"?`,
                        onClick: () => handleDelete(c._id),
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#777777]">
                  No categories found. Create one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ==================== AUTHORS MANAGER ==================== */
export const AdminAuthorsPage = () => {
  const [authors, setAuthors] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    affiliation: '',
    country: '',
    orcid: '',
    bio: '',
    researchInterests: '',
    avatarUrl: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });

  const load = () => api.get('/admin/authors').then((r) => setAuthors(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm({ name: '', email: '', affiliation: '', country: '', orcid: '', bio: '', researchInterests: '', avatarUrl: '' });
    setEditingId(null);
    setAvatarFile(null);
    setRemoveAvatar(false);
    setUploadProgress(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      setFeedback({ type: 'error', text: 'Author name is required.' });
      return;
    }
    setSaving(true);
    setUploadProgress(0);
    setFeedback({ type: 'success', text: '' });
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'avatarUrl') fd.append(k, v);
      });
      if (removeAvatar) fd.append('removeAvatar', 'true');
      if (avatarFile) fd.append('avatar', avatarFile);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      };

      if (editingId) {
        await api.put(`/admin/authors/${editingId}`, fd, config);
        setFeedback({ type: 'success', text: 'Author updated.' });
      } else {
        await api.post('/admin/authors', fd, config);
        setFeedback({ type: 'success', text: 'Author added.' });
      }
      resetForm();
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
      setUploadProgress(0);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Authors Directory Management</h1>
      </div>
      <FeedbackBanner feedback={feedback} />

      <form noValidate onSubmit={handleSubmit} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Author Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="Affiliation"
            value={form.affiliation}
            onChange={(e) => setForm({ ...form, affiliation: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="Country"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="ORCID"
            value={form.orcid}
            onChange={(e) => setForm({ ...form, orcid: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="Interests (comma separated)"
            value={form.researchInterests}
            onChange={(e) => setForm({ ...form, researchInterests: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Short Academic Biography"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
        />

        <ImageUploadField
          label="Author Profile Picture (Cloudinary: research-platform/authors)"
          currentUrl={removeAvatar ? '' : form.avatarUrl}
          file={avatarFile}
          onFileSelect={(f) => {
            setAvatarFile(f);
            setRemoveAvatar(false);
          }}
          onRemove={() => {
            setAvatarFile(null);
            setRemoveAvatar(true);
            setForm((prev) => ({ ...prev, avatarUrl: '' }));
          }}
          progress={uploadProgress}
        />

        <div className="flex gap-2">
          <AdminActionButton
            type="submit"
            loading={saving}
            loadingText={editingId ? 'Updating' : 'Creating'}
            icon={editingId ? Save : Plus}
          >
            {editingId ? 'Update Author' : 'Add Author'}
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
              <th className="p-3">Author</th>
              <th className="p-3">Affiliation &amp; Country</th>
              <th className="p-3">ORCID</th>
              <th className="p-3">Papers</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {authors.map((a) => (
              <tr key={a._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-semibold text-[#17191D] rounded-l-2xl">
                  <div className="flex items-center gap-2.5">
                    {a.avatarUrl && (
                      <SmartImage
                        src={a.avatarUrl}
                        alt={a.name}
                        width={100}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                    )}
                    <span>{a.name}</span>
                  </div>
                </td>
                <td className="p-3 text-[#777777]">
                  {a.affiliation} {a.country ? `(${a.country})` : ''}
                </td>
                <td className="p-3 font-mono">{a.orcid || '—'}</td>
                <td className="p-3 font-mono">{a.paperCount || 0}</td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      {
                        label: 'Edit Author',
                        icon: Edit3,
                        onClick: () => {
                          setEditingId(a._id);
                          setAvatarFile(null);
                          setRemoveAvatar(false);
                          setForm({
                            name: htmlToPlainText(a.name),
                            email: a.email || '',
                            affiliation: htmlToPlainText(a.affiliation || ''),
                            country: a.country || '',
                            orcid: a.orcid || '',
                            bio: htmlToPlainText(a.bio || ''),
                            researchInterests: (a.researchInterests || []).join(', '),
                            avatarUrl: a.avatarUrl || '',
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        },
                      },
                      {
                        label: 'Delete Author',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Remove author "${a.name}"?`,
                        onClick: async () => {
                          try {
                            await api.delete(`/admin/authors/${a._id}`);
                            setFeedback({ type: 'success', text: 'Author removed.' });
                            load();
                          } catch (err) {
                            setFeedback({ type: 'error', text: getErrorMessage(err) });
                          }
                        },
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {authors.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#777777]">
                  No authors found yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ==================== EDITORIAL BOARD MANAGER ==================== */
export const AdminEditorialBoardPage = () => {
  const [members, setMembers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });
  const [form, setForm] = useState({
    name: '',
    designation: '',
    qualification: '',
    institution: '',
    country: '',
    biography: '',
    researchInterests: '',
    email: '',
    showEmail: false,
    order: 0,
    profileImageUrl: '',
  });

  const load = () => api.get('/admin/editorial-board?all=true').then((r) => setMembers(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setPhoto(null);
    setRemovePhoto(false);
    setUploadProgress(0);
    setForm({
      name: '',
      designation: '',
      qualification: '',
      institution: '',
      country: '',
      biography: '',
      researchInterests: '',
      email: '',
      showEmail: false,
      order: 0,
      profileImageUrl: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.name.trim() || !form.designation.trim()) {
      setFeedback({ type: 'error', text: 'Member full name and designation are required.' });
      return;
    }
    setSaving(true);
    setUploadProgress(0);
    setFeedback({ type: 'success', text: '' });
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'profileImageUrl') fd.append(k, v);
      });
      if (removePhoto) fd.append('removeProfileImage', 'true');
      if (photo) fd.append('profileImage', photo);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      };

      if (editingId) {
        await api.put(`/admin/editorial-board/${editingId}`, fd, config);
        setFeedback({ type: 'success', text: 'Editorial member updated.' });
      } else {
        await api.post('/admin/editorial-board', fd, config);
        setFeedback({ type: 'success', text: 'Editorial member added.' });
      }
      resetForm();
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
      setUploadProgress(0);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Editorial Board Management</h1>
      </div>
      <FeedbackBanner feedback={feedback} />

      <form noValidate onSubmit={handleSubmit} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            required
            placeholder="Designation (e.g. Editor-in-Chief) *"
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            required
            placeholder="Qualification *"
            value={form.qualification}
            onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            required
            placeholder="Institution *"
            value={form.institution}
            onChange={(e) => setForm({ ...form, institution: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            required
            placeholder="Country *"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="Research Interests (comma separated)"
            value={form.researchInterests}
            onChange={(e) => setForm({ ...form, researchInterests: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
          <input
            type="number"
            placeholder="Display Order"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: e.target.value })}
            className="px-3.5 py-2.5 text-sm rounded-2xl glass-input"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Biography"
          value={form.biography}
          onChange={(e) => setForm({ ...form, biography: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
        />

        <ImageUploadField
          label="Editorial Profile Picture (Cloudinary: research-platform/editorial-board)"
          currentUrl={removePhoto ? '' : form.profileImageUrl}
          file={photo}
          onFileSelect={(f) => {
            setPhoto(f);
            setRemovePhoto(false);
          }}
          onRemove={() => {
            setPhoto(null);
            setRemovePhoto(true);
            setForm((prev) => ({ ...prev, profileImageUrl: '' }));
          }}
          progress={uploadProgress}
        />

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs text-[#777777]">
            <input
              type="checkbox"
              checked={form.showEmail}
              onChange={(e) => setForm({ ...form, showEmail: e.target.checked })}
            />
            Show email publicly
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-surface px-4 py-2 rounded-full text-xs">
                Cancel
              </button>
            )}
            <AdminActionButton
              type="submit"
              loading={saving}
              loadingText={editingId ? 'Saving' : 'Adding'}
              icon={editingId ? Save : Plus}
            >
              {editingId ? 'Save Member' : 'Add Member'}
            </AdminActionButton>
          </div>
        </div>
      </form>

      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#777777] uppercase">
              <th className="p-3">Member</th>
              <th className="p-3">Designation</th>
              <th className="p-3">Institution</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-semibold text-[#17191D] rounded-l-2xl">
                  <div className="flex items-center gap-2.5">
                    {m.profileImageUrl && (
                      <SmartImage
                        src={m.profileImageUrl}
                        alt={m.name}
                        width={100}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                    )}
                    <div>
                      {m.name}
                      <div className="font-normal text-[#777777]">{m.qualification}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-[#777777]">{m.designation}</td>
                <td className="p-3 text-[#777777]">
                  {m.institution}, {m.country}
                </td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      {
                        label: 'Edit Member',
                        icon: Edit3,
                        onClick: () => {
                          setEditingId(m._id);
                          setPhoto(null);
                          setRemovePhoto(false);
                          setForm({
                            name: htmlToPlainText(m.name),
                            designation: htmlToPlainText(m.designation),
                            qualification: htmlToPlainText(m.qualification || ''),
                            institution: htmlToPlainText(m.institution || ''),
                            country: m.country || '',
                            biography: htmlToPlainText(m.biography || ''),
                            researchInterests: (m.researchInterests || []).join(', '),
                            email: m.email || '',
                            showEmail: Boolean(m.showEmail),
                            order: m.order || 0,
                            profileImageUrl: m.profileImageUrl || '',
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        },
                      },
                      {
                        label: 'Remove Member',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Remove "${m.name}" from the Editorial Board?`,
                        onClick: async () => {
                          try {
                            await api.delete(`/admin/editorial-board/${m._id}`);
                            setFeedback({ type: 'success', text: 'Editorial member removed.' });
                            load();
                          } catch (err) {
                            setFeedback({ type: 'error', text: getErrorMessage(err) });
                          }
                        },
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {members.length === 0 && (
              <tr>
                <td colSpan="4" className="p-8 text-center text-[#777777]">
                  No editorial board members found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
