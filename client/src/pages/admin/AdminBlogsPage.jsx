import React, { useEffect, useState } from 'react';
import { Edit3, ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import RichTextEditor from '../../components/common/RichTextEditor';
import ImageUploadField from '../../components/common/ImageUploadField';
import SmartImage from '../../components/common/SmartImage';
import AdminActionButton from '../../components/admin/AdminActionButton';
import ActionMenu from '../../components/admin/ActionMenu';
import { useToast } from '../../context/ToastContext';
import { formatDate, htmlToPlainText } from '../../utils/format';

const AdminBlogsPage = () => {
  const { toast } = useToast();
  const [blogs, setBlogs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Academic Publishing',
    tags: '',
    authorName: 'Meridian Editorial Team',
    status: 'draft',
    metaTitle: '',
    metaDescription: '',
    featuredImageUrl: '',
  });

  const load = () => api.get('/admin/blogs').then((r) => setBlogs(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setImageFile(null);
    setRemoveImage(false);
    setUploadProgress(0);
    setForm({
      title: '',
      excerpt: '',
      content: '',
      category: 'Academic Publishing',
      tags: '',
      authorName: 'Meridian Editorial Team',
      status: 'draft',
      metaTitle: '',
      metaDescription: '',
      featuredImageUrl: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      toast.error('Title, excerpt, and article content are required.', 'Validation Error');
      return;
    }
    setSaving(true);
    setUploadProgress(0);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'featuredImageUrl') fd.append(k, v);
      });
      if (removeImage) fd.append('removeFeaturedImage', 'true');
      if (imageFile) fd.append('featuredImage', imageFile);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      };

      if (editingId) {
        await api.put(`/admin/blogs/${editingId}`, fd, config);
        toast.success('Blog article updated and synced with Cloudinary.', 'Article Updated');
      } else {
        await api.post('/admin/blogs', fd, config);
        toast.success('Blog article created and saved cleanly.', 'Blog Created');
      }
      resetForm();
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Blog Save Failed');
      setUploadProgress(0);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Blogs &amp; Academic Articles</h1>
      </div>

      <form noValidate onSubmit={handleSubmit} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#777777] mb-1">Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">Category</label>
            <input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#777777] mb-1">Author Name</label>
            <input
              value={form.authorName}
              onChange={(e) => setForm({ ...form, authorName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-[#777777] mb-1">Tags (comma separated)</label>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
        </div>

        <ImageUploadField
          label="Featured Image (Cloudinary: research-platform/blogs)"
          currentUrl={removeImage ? '' : form.featuredImageUrl}
          file={imageFile}
          onFileSelect={(f) => {
            setImageFile(f);
            setRemoveImage(false);
          }}
          onRemove={() => {
            setImageFile(null);
            setRemoveImage(true);
            setForm((prev) => ({ ...prev, featuredImageUrl: '' }));
          }}
          progress={uploadProgress}
        />

        <div>
          <label className="block text-xs font-semibold text-[#777777] mb-1">Excerpt *</label>
          <textarea
            required
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#777777] mb-1">Article Content *</label>
          <RichTextEditor
            value={form.content}
            onChange={(val) => setForm((f) => ({ ...f, content: val }))}
            minHeight="180px"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            placeholder="SEO Meta Title (optional)"
            value={form.metaTitle}
            onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="SEO Meta Description (optional)"
            value={form.metaDescription}
            onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>

        <div className="flex gap-2">
          <AdminActionButton
            type="submit"
            loading={saving}
            loadingText={editingId ? 'Updating' : 'Saving'}
            icon={editingId ? Save : Plus}
          >
            {editingId ? 'Update Article' : 'Save Article'}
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
              <th className="p-3">Cover &amp; Title</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3">Published</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((b) => (
              <tr key={b._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-semibold text-[#17191D] rounded-l-2xl">
                  <div className="flex items-center gap-3">
                    {b.featuredImageUrl && (
                      <SmartImage
                        src={b.featuredImageUrl}
                        alt={b.title}
                        width={120}
                        className="w-12 h-9 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <span className="line-clamp-1">{b.title}</span>
                  </div>
                </td>
                <td className="p-3">{b.category}</td>
                <td className="p-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold capitalize ${
                      b.status === 'published' ? 'bg-[#EEEDE9]/85 text-[#17191D]' : 'bg-white/80 text-[#777777]'
                    }`}
                  >
                    {b.status}
                  </span>
                </td>
                <td className="p-3">{formatDate(b.publishedAt || b.createdAt)}</td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      b.status === 'published'
                        ? {
                            label: 'View Live Article',
                            icon: ExternalLink,
                            to: `/blogs/${b.slug}`,
                            target: '_blank',
                          }
                        : null,
                      {
                        label: 'Edit Article',
                        icon: Edit3,
                        onClick: () => {
                          setEditingId(b._id);
                          setImageFile(null);
                          setRemoveImage(false);
                          setForm({
                            title: htmlToPlainText(b.title),
                            excerpt: htmlToPlainText(b.excerpt),
                            content: b.content || '',
                            category: b.category,
                            tags: (b.tags || []).join(', '),
                            authorName: htmlToPlainText(b.authorName),
                            status: b.status,
                            metaTitle: htmlToPlainText(b.seo?.metaTitle || ''),
                            metaDescription: htmlToPlainText(b.seo?.metaDescription || ''),
                            featuredImageUrl: b.featuredImageUrl || '',
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        },
                      },
                      {
                        label: 'Delete Article',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Delete article "${b.title}" and remove its Cloudinary cover?`,
                        onClick: async () => {
                          try {
                            await api.delete(`/admin/blogs/${b._id}`);
                            toast.success('Blog article deleted cleanly.', 'Deleted');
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
            {blogs.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#777777]">
                  No articles published yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBlogsPage;
