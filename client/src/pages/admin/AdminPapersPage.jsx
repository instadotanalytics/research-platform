import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle,
  Edit3,
  ExternalLink,
  FileText,
  PauseCircle,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import ActionMenu from '../../components/admin/ActionMenu';

const statusColors = {
  published: 'bg-[#256FA3]/15 text-[#256FA3]',
  draft: 'bg-[#EEEDE9] text-[#777777]',
  scheduled: 'bg-[#256FA3]/25 text-[#17191D]',
  unpublished: 'bg-[#EEEDE9] text-[#17191D]',
};

const AdminPapersPage = ({ publishedOnly = false }) => {
  const location = useLocation();
  const { toast } = useToast();
  const [papers, setPapers] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState(publishedOnly ? 'published' : '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (location.state?.message) {
      toast.success(location.state.message, 'Saved');
    }
  }, [location.state?.message]);

  useEffect(() => {
    setStatusFilter(publishedOnly ? 'published' : '');
  }, [publishedOnly]);

  const loadPapers = () => {
    setLoading(true);
    api
      .get('/admin/papers', {
        params: { q, status: publishedOnly ? 'published' : statusFilter, limit: 50 },
      })
      .then((res) => setPapers(res.data.data.papers || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPapers();
  }, [statusFilter, publishedOnly]);

  const handleStatusChange = async (paper, newStatus) => {
    try {
      await api.patch(`/admin/papers/${paper._id}/status`, { status: newStatus });
      toast.success(`Updated "${paper.title}" to ${newStatus}.`, 'Status Updated');
      loadPapers();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Status Update Failed');
    }
  };

  const handleDelete = async (paper) => {
    try {
      await api.delete(`/admin/papers/${paper._id}`);
      toast.success(`Deleted "${paper.title}".`, 'Paper Deleted');
      loadPapers();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Delete Failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-surface-strong rounded-3xl p-6 flex flex-wrap items-center justify-between gap-3 shadow-editorial">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#17191D]">
            {publishedOnly ? 'Published Research Papers' : 'Research Papers Management'}
          </h1>
          <p className="text-xs text-[#777777]">
            Create, edit, preview, schedule, publish, or unpublish research manuscripts.
          </p>
        </div>
        <Link
          to="/admin/papers/new"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-accent text-xs font-medium shadow-editorial-sm"
        >
          <Plus className="w-4 h-4" /> Add New Research
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="glass-surface rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between shadow-editorial-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadPapers();
          }}
          className="flex gap-2 flex-1 min-w-0 w-full sm:w-auto sm:min-w-[240px]"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, author, DOI..."
              className="w-full pl-10 pr-3 py-2 text-sm rounded-2xl glass-input"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-2xl btn-accent text-xs font-semibold">
            Search
          </button>
        </form>

        {!publishedOnly && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-2xl glass-input"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="unpublished">Unpublished</option>
          </select>
        )}
      </div>

      {/* Frosted Borderless Table */}
      <div className="glass-surface-strong rounded-3xl overflow-x-auto shadow-editorial p-2">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="text-[#777777] uppercase tracking-wider text-[11px]">
              <th className="p-3.5">Title &amp; Author</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Metrics</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#777777]">
                  Loading research papers...
                </td>
              </tr>
            ) : papers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#777777]">
                  No research papers found.
                </td>
              </tr>
            ) : (
              papers.map((p) => (
                <tr key={p._id} className="hover:bg-white/60 transition-colors">
                  <td className="p-3.5 max-w-sm rounded-l-2xl">
                    <div className="font-semibold text-[#17191D] line-clamp-1">{p.title}</div>
                    <div className="text-[#777777] mt-0.5">
                      {p.authorName} {p.doi ? `• DOI: ${p.doi}` : ''}
                    </div>
                  </td>
                  <td className="p-3.5 text-[#777777]">{p.category?.name || p.categoryName}</td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-1 rounded-full font-semibold capitalize ${statusColors[p.status] || 'bg-white/75'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-[#777777] whitespace-nowrap">
                    {formatDate(p.publicationDate)}
                  </td>
                  <td className="p-3.5 font-mono text-[#777777] whitespace-nowrap">
                    {p.viewsCount}v / {p.downloadsCount}d
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap rounded-r-2xl">
                    <ActionMenu
                      items={[
                        p.status === 'published'
                          ? {
                              label: 'View Public Page',
                              icon: ExternalLink,
                              to: `/research/${p.slug}`,
                              target: '_blank',
                            }
                          : null,
                        {
                          label: 'Open PDF',
                          icon: FileText,
                          href: `${import.meta.env.VITE_API_BASE_URL || '/api'}/admin/papers/${p._id}/pdf`,
                        },
                        {
                          label: 'Edit Paper',
                          icon: Edit3,
                          to: `/admin/papers/edit/${p._id}`,
                        },
                        p.status === 'published'
                          ? {
                              label: 'Unpublish Paper',
                              icon: PauseCircle,
                              onClick: () => handleStatusChange(p, 'unpublished'),
                            }
                          : {
                              label: 'Publish Paper',
                              icon: CheckCircle,
                              onClick: () => handleStatusChange(p, 'published'),
                            },
                        {
                          label: 'Delete Paper',
                          icon: Trash2,
                          danger: true,
                          confirmMessage: `Permanently delete "${p.title}"?`,
                          onClick: () => handleDelete(p),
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
    </div>
  );
};

export default AdminPapersPage;
