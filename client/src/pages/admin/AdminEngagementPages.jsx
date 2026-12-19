import React, { useEffect, useState } from 'react';
import { Download, Edit3, Mail, MailOpen, Plus, Save, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import RichTextEditor from '../../components/common/RichTextEditor';
import ImageUploadField from '../../components/common/ImageUploadField';
import AdminActionButton from '../../components/admin/AdminActionButton';
import ActionMenu from '../../components/admin/ActionMenu';
import { useToast } from '../../context/ToastContext';
import { formatDate, htmlToPlainText } from '../../utils/format';

const FeedbackBanner = ({ feedback }) => {
  const { toast } = useToast();
  useEffect(() => {
    if (!feedback?.text) return;
    if (feedback.type === 'error') toast.error(feedback.text);
    else toast.success(feedback.text);
  }, [feedback]);
  return null;
};

/* ==================== ANNOUNCEMENTS ==================== */
export const AdminAnnouncementsPage = () => {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });
  const [form, setForm] = useState({
    title: '',
    summary: '',
    content: '',
    type: 'Notice',
    actionLink: '',
    isPinned: false,
    isPublished: true,
    imageUrl: '',
  });

  const load = () => api.get('/admin/announcements').then((r) => setItems(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setImageFile(null);
    setRemoveImage(false);
    setUploadProgress(0);
    setForm({ title: '', summary: '', content: '', type: 'Notice', actionLink: '', isPinned: false, isPublished: true, imageUrl: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setUploadProgress(0);
    setFeedback({ type: 'success', text: '' });
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'imageUrl') fd.append(k, v);
      });
      if (removeImage) fd.append('removeImage', 'true');
      if (imageFile) fd.append('image', imageFile);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      };

      if (editingId) {
        await api.put(`/admin/announcements/${editingId}`, fd, config);
        setFeedback({ type: 'success', text: 'Announcement updated cleanly.' });
      } else {
        await api.post('/admin/announcements', fd, config);
        setFeedback({ type: 'success', text: 'Announcement published cleanly.' });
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
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Announcements &amp; Calls for Papers</h1>
      </div>
      <FeedbackBanner feedback={feedback} />

      <form onSubmit={handleSubmit} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Announcement Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          >
            <option value="Call for Papers">Call for Papers</option>
            <option value="Notice">Notice</option>
            <option value="Policy Update">Policy Update</option>
            <option value="Journal Launch">Journal Launch</option>
            <option value="General">General</option>
          </select>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Short Summary *"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            placeholder="Action Link (e.g. /submit)"
            value={form.actionLink}
            onChange={(e) => setForm({ ...form, actionLink: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
        </div>
        <ImageUploadField
          label="Announcement Image (Cloudinary: research-platform/announcements)"
          currentUrl={removeImage ? '' : form.imageUrl}
          file={imageFile}
          onFileSelect={(f) => {
            setImageFile(f);
            setRemoveImage(false);
          }}
          onRemove={() => {
            setImageFile(null);
            setRemoveImage(true);
            setForm((prev) => ({ ...prev, imageUrl: '' }));
          }}
          progress={uploadProgress}
        />
        <RichTextEditor
          value={form.content}
          onChange={(val) => setForm((f) => ({ ...f, content: val }))}
          minHeight="120px"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.isPinned}
                onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
              />
              Pin to top
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
          </div>
          <div className="flex gap-2">
            {editingId && (
              <button type="button" onClick={resetForm} className="px-3 py-2 rounded-full bg-white/80 text-xs">
                Cancel
              </button>
            )}
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-surface px-4 py-2 rounded-full text-xs">
                Cancel
              </button>
            )}
            <AdminActionButton
              type="submit"
              loading={saving}
              loadingText={editingId ? 'Updating' : 'Creating'}
              icon={editingId ? Save : Plus}
            >
              {editingId ? 'Update Announcement' : 'Create Announcement'}
            </AdminActionButton>
          </div>
        </div>
      </form>

      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#777777] uppercase">
              <th className="p-3">Title</th>
              <th className="p-3">Type</th>
              <th className="p-3">Pinned</th>
              <th className="p-3">Published</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-semibold text-[#17191D] rounded-l-2xl">{a.title}</td>
                <td className="p-3">{a.type}</td>
                <td className="p-3">{a.isPinned ? 'Yes' : 'No'}</td>
                <td className="p-3">{a.isPublished ? 'Published' : 'Hidden'}</td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      {
                        label: 'Edit Announcement',
                        icon: Edit3,
                        onClick: () => {
                          setEditingId(a._id);
                          setImageFile(null);
                          setRemoveImage(false);
                          setForm({
                            title: htmlToPlainText(a.title),
                            summary: htmlToPlainText(a.summary || ''),
                            content: a.content || '',
                            type: a.type,
                            actionLink: a.actionLink || '',
                            isPinned: Boolean(a.isPinned),
                            isPublished: Boolean(a.isPublished),
                            imageUrl: a.imageUrl || '',
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        },
                      },
                      {
                        label: 'Delete Announcement',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Delete announcement "${a.title}"?`,
                        onClick: async () => {
                          try {
                            await api.delete(`/admin/announcements/${a._id}`);
                            setFeedback({ type: 'success', text: 'Announcement deleted.' });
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
            {items.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#777777]">
                  No announcements found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ==================== EVENTS ==================== */
export const AdminEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'success', text: '' });
  const [form, setForm] = useState({
    title: '',
    eventType: 'Conference',
    summary: '',
    description: '',
    startDate: '',
    endDate: '',
    location: '',
    isVirtual: false,
    registrationUrl: '',
    status: 'Upcoming',
    isPublished: true,
    coverImageUrl: '',
  });

  const load = () => api.get('/admin/events').then((r) => setEvents(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setCoverFile(null);
    setRemoveCover(false);
    setUploadProgress(0);
    setForm({
      title: '',
      eventType: 'Conference',
      summary: '',
      description: '',
      startDate: '',
      endDate: '',
      location: '',
      isVirtual: false,
      registrationUrl: '',
      status: 'Upcoming',
      isPublished: true,
      coverImageUrl: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setUploadProgress(0);
    setFeedback({ type: 'success', text: '' });
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'coverImageUrl') fd.append(k, v);
      });
      if (removeCover) fd.append('removeCoverImage', 'true');
      if (coverFile) fd.append('coverImage', coverFile);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      };

      if (editingId) {
        await api.put(`/admin/events/${editingId}`, fd, config);
        setFeedback({ type: 'success', text: 'Event updated cleanly.' });
      } else {
        await api.post('/admin/events', fd, config);
        setFeedback({ type: 'success', text: 'Event created cleanly.' });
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
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Conferences &amp; Events</h1>
      </div>
      <FeedbackBanner feedback={feedback} />

      <form onSubmit={handleSubmit} className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Event Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <select
            value={form.eventType}
            onChange={(e) => setForm({ ...form, eventType: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          >
            <option value="Conference">Conference</option>
            <option value="Symposium">Symposium</option>
            <option value="Workshop">Workshop</option>
            <option value="Webinar">Webinar</option>
            <option value="Colloquium">Colloquium</option>
          </select>
          <input
            required
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            required
            placeholder="Location / Venue *"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <input
            required
            placeholder="Short Summary *"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2 text-sm rounded-2xl glass-input"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-2xl glass-input"
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Past">Past</option>
          </select>
        </div>

        <ImageUploadField
          label="Event Cover Image (Cloudinary: research-platform/events)"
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

        <RichTextEditor
          value={form.description}
          onChange={(val) => setForm((f) => ({ ...f, description: val }))}
          minHeight="120px"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.isVirtual}
                onChange={(e) => setForm({ ...form, isVirtual: e.target.checked })}
              />
              Virtual / Hybrid
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
          </div>
          <div className="flex gap-2">
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-surface px-4 py-2 rounded-full text-xs">
                Cancel
              </button>
            )}
            <AdminActionButton
              type="submit"
              loading={saving}
              loadingText={editingId ? 'Updating' : 'Creating'}
              icon={editingId ? Save : Plus}
            >
              {editingId ? 'Update Event' : 'Create Event'}
            </AdminActionButton>
          </div>
        </div>
      </form>

      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#777777] uppercase">
              <th className="p-3">Title</th>
              <th className="p-3">Type</th>
              <th className="p-3">Start Date</th>
              <th className="p-3">Location</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-semibold text-[#17191D] rounded-l-2xl">{ev.title}</td>
                <td className="p-3">{ev.eventType}</td>
                <td className="p-3">{formatDate(ev.startDate)}</td>
                <td className="p-3">{ev.location}</td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      {
                        label: 'Edit Event',
                        icon: Edit3,
                        onClick: () => {
                          setEditingId(ev._id);
                          setCoverFile(null);
                          setRemoveCover(false);
                          setForm({
                            title: htmlToPlainText(ev.title),
                            eventType: ev.eventType,
                            summary: htmlToPlainText(ev.summary || ''),
                            description: ev.description || '',
                            startDate: ev.startDate ? new Date(ev.startDate).toISOString().slice(0, 10) : '',
                            endDate: ev.endDate ? new Date(ev.endDate).toISOString().slice(0, 10) : '',
                            location: htmlToPlainText(ev.location || ''),
                            isVirtual: Boolean(ev.isVirtual),
                            registrationUrl: ev.registrationUrl || '',
                            status: ev.status,
                            isPublished: Boolean(ev.isPublished),
                            coverImageUrl: ev.coverImageUrl || '',
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        },
                      },
                      {
                        label: 'Delete Event',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Delete event "${ev.title}"?`,
                        onClick: async () => {
                          try {
                            await api.delete(`/admin/events/${ev._id}`);
                            setFeedback({ type: 'success', text: 'Event deleted.' });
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
            {events.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#777777]">
                  No events scheduled yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ==================== CONTACT MESSAGES ==================== */
export const AdminMessagesPage = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState([]);

  const load = () => api.get('/admin/messages').then((r) => setMessages(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (m) => {
    try {
      const nextStatus = m.status === 'unread' ? 'read' : 'unread';
      await api.patch(`/admin/messages/${m._id}/status`, { status: nextStatus });
      toast.success(`Inquiry marked as ${nextStatus}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">Contact Inquiries</h1>
      </div>
      <div className="space-y-3">
        {messages.length === 0 ? (
          <div className="glass-surface rounded-3xl p-8 text-center text-sm text-[#777777]">
            No contact inquiries received yet.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m._id}
              className={`rounded-3xl p-6 shadow-editorial-sm ${
                m.status === 'unread' ? 'glass-surface-strong bg-[#256FA3]/25' : 'glass-surface'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#17191D] text-sm">{m.subject}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        m.status === 'unread' ? 'bg-[#256FA3]/70 text-[#17191D]' : 'bg-white/80 text-[#777777]'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#777777] mt-0.5">
                    From: <strong className="text-[#17191D]">{m.name}</strong> ({m.email}) &bull; {formatDate(m.createdAt)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatus(m)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 text-xs font-semibold hover:bg-white"
                  >
                    {m.status === 'unread' ? (
                      <>
                        <MailOpen className="w-3.5 h-3.5" /> Mark Read
                      </>
                    ) : (
                      <>
                        <Mail className="w-3.5 h-3.5" /> Mark Unread
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm('Delete inquiry?')) {
                        try {
                          await api.delete(`/admin/messages/${m._id}`);
                          toast.success('Inquiry deleted.');
                          load();
                        } catch (err) {
                          toast.error(getErrorMessage(err));
                        }
                      }
                    }}
                    className="p-1.5 rounded-xl bg-rose-100/80 text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#777777] whitespace-pre-line">{m.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* ==================== NEWSLETTER SUBSCRIBERS ==================== */
export const AdminSubscribersPage = () => {
  const { toast } = useToast();
  const [subs, setSubs] = useState([]);
  const load = () => api.get('/admin/subscribers').then((r) => setSubs(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const exportCsv = () => {
    const rows = ['Email,Status,SubscribedAt', ...subs.map((s) => `${s.email},${s.status},${s.createdAt}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'newsletter-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${subs.length} subscriber(s) to CSV.`, 'CSV Exported');
  };

  return (
    <div className="space-y-5">
      <div className="glass-surface-strong rounded-3xl p-6 flex items-center justify-between shadow-editorial">
        <h1 className="font-serif text-2xl font-semibold text-[#17191D]">
          Newsletter Subscribers ({subs.length})
        </h1>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-accent text-xs font-semibold"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#777777] uppercase">
              <th className="p-3">Email</th>
              <th className="p-3">Status</th>
              <th className="p-3">Subscribed Date</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s._id} className="hover:bg-white/60 transition-colors">
                <td className="p-3 font-medium text-[#17191D] rounded-l-2xl">{s.email}</td>
                <td className="p-3 capitalize">{s.status}</td>
                <td className="p-3">{formatDate(s.createdAt)}</td>
                <td className="p-3 text-right rounded-r-2xl">
                  <ActionMenu
                    items={[
                      {
                        label: 'Remove Subscriber',
                        icon: Trash2,
                        danger: true,
                        confirmMessage: `Unsubscribe & remove ${s.email}?`,
                        onClick: async () => {
                          try {
                            await api.delete(`/admin/subscribers/${s._id}`);
                            toast.success(`Removed ${s.email} from newsletter.`);
                            load();
                          } catch (err) {
                            toast.error(getErrorMessage(err));
                          }
                        },
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {subs.length === 0 && (
              <tr>
                <td colSpan="4" className="p-8 text-center text-[#777777]">
                  No newsletter subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
