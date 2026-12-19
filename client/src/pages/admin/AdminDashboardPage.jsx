import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  Inbox,
  XCircle,
  Newspaper,
  Users,
  Eye,
  Clock,
  Award,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
  Cell,
} from 'recharts';
import api from '../../services/api';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { AnimatedCounter, ScrollReveal } from '../../components/ui/MotionPrimitives';
import { formatDate } from '../../utils/format';

const pipelineColors = ['#256FA3', '#256FA3', '#DCDDDF', '#256FA3', '#17191D'];

const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/analytics')
      .then((res) => setAnalytics(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-24 glass-surface rounded-2xl" />
          ))}
        </div>
        <div className="h-72 glass-surface rounded-3xl" />
      </div>
    );
  }

  const kpis = analytics?.kpis || {};
  const cards = [
    { label: 'Total Research Papers', value: kpis.totalPapers || 0, icon: FileText, to: '/admin/papers' },
    { label: 'Published Papers', value: kpis.publishedPapers || 0, icon: CheckCircle2, to: '/admin/published-papers' },
    { label: 'Pending Submissions', value: kpis.pendingSubmissions || 0, icon: Inbox, to: '/admin/submissions' },
    { label: 'Accepted Submissions', value: kpis.acceptedSubmissions || 0, icon: Award, to: '/admin/submissions' },
    { label: 'Rejected Submissions', value: kpis.rejectedSubmissions || 0, icon: XCircle, to: '/admin/submissions' },
    { label: 'Total Blog Posts', value: kpis.totalBlogs || 0, icon: Newspaper, to: '/admin/blogs' },
    { label: 'Total Authors', value: kpis.totalAuthors || 0, icon: Users, to: '/admin/authors' },
    { label: 'Website Page Views', value: kpis.visitorCount || 0, icon: Eye, to: '/admin/seo' },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 w-full min-w-0 overflow-x-hidden">
      {/* Compact Responsive Analytics Header */}
      <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-6 lg:p-7 shadow-editorial relative overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-3 sm:gap-4 items-center">
          <div className="lg:col-span-9 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEEDE9] text-[10.5px] sm:text-[11px] font-medium uppercase tracking-wider text-[#17191D] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
              Live Editorial Telemetry
            </span>
            <h1 className="text-xl sm:text-3xl font-semibold text-[#17191D]">
              Editorial Dashboard
            </h1>
            <p className="text-[11.5px] sm:text-xs font-normal text-[#777777] mt-1 leading-relaxed">
              Real-time MongoDB &amp; Cloudinary metrics across research manuscripts, submissions, journals, and readership.
            </p>
            <div className="mt-3.5 sm:mt-4 flex flex-wrap gap-2">
              <Link
                to="/admin/submissions"
                className="btn-surface px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11.5px] sm:text-xs font-medium no-underline"
              >
                Review ({kpis.pendingSubmissions || 0})
              </Link>
              <Link
                to="/admin/papers/new"
                className="btn-accent px-4 py-1.5 sm:px-5 sm:py-2 rounded-full text-[11.5px] sm:text-xs font-medium no-underline"
              >
                + Add Research Paper
              </Link>
              <Link
                to="/admin/media"
                className="btn-surface px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11.5px] sm:text-xs font-medium no-underline"
              >
                Cloudinary Media
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Compact KPI Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.to} className="block h-full min-w-0 no-underline">
              <Tilt3DCard className="bg-[#FFFFFF] rounded-xl sm:rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between shadow-editorial-sm hover:shadow-editorial h-full min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2 sm:mb-3">
                  <span className="text-[11px] sm:text-xs font-medium text-[#777777] leading-snug min-w-0 break-words">
                    {c.label}
                  </span>
                  <div className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-lg sm:rounded-xl bg-[#EEEDE9] text-[#256FA3]">
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-semibold text-[#17191D]">
                  <AnimatedCounter value={c.value} />
                </div>
              </Tilt3DCard>
            </Link>
          );
        })}
      </div>

      {/* Compact Analytics Charts */}
      <ScrollReveal>
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="glass-surface-strong rounded-2xl sm:rounded-3xl p-4 sm:p-5 min-w-0 overflow-hidden shadow-editorial">
            <h2 className="text-base sm:text-lg font-semibold text-[#17191D] mb-3 sm:mb-4">
              6-Month Activity Trend
            </h2>
            <div className="h-48 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.monthlyTrend || []} margin={{ left: -12, right: 6, top: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,36,59,0.08)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#777777' }} />
                  <YAxis allowDecimals={false} width={36} tick={{ fontSize: 10, fill: '#777777' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area
                    type="monotone"
                    dataKey="submissions"
                    name="Submissions"
                    stroke="#777777"
                    fill="#DCDDDF"
                  />
                  <Area
                    type="monotone"
                    dataKey="published"
                    name="Published"
                    stroke="#17191D"
                    fill="#256FA3"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-surface-strong rounded-2xl sm:rounded-3xl p-4 sm:p-5 min-w-0 overflow-hidden shadow-editorial">
            <h2 className="text-base sm:text-lg font-semibold text-[#17191D] mb-3 sm:mb-4">
              Submission Review Funnel
            </h2>
            <div className="h-48 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.submissionStatusBreakdown || []} margin={{ left: 14, right: 8, top: 4, bottom: 14 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,25,29,0.08)" />
                  <XAxis dataKey="name" tick={{ fontSize: 9.5, fill: '#777777' }} interval={0} angle={-18} textAnchor="end" height={56} dy={4} />
                  <YAxis allowDecimals={false} width={36} tick={{ fontSize: 10, fill: '#777777' }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Manuscripts" radius={[8, 8, 0, 0]}>
                    {(analytics?.submissionStatusBreakdown || []).map((_, index) => (
                      <Cell key={index} fill={pipelineColors[index % pipelineColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-surface-strong rounded-2xl sm:rounded-3xl p-4 sm:p-5 min-w-0 overflow-hidden shadow-editorial">
            <h2 className="text-base sm:text-lg font-semibold text-[#17191D] mb-3 sm:mb-4">
              Papers by Category
            </h2>
            <div className="h-52 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.papersByCategory || []} layout="vertical" margin={{ left: 0, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,36,59,0.08)" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#777777' }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={92}
                    tick={{ fontSize: 9.5, fill: '#777777' }}
                    tickFormatter={(val) => (val && val.length > 14 ? `${val.slice(0, 13)}…` : val)}
                  />
                  <Tooltip />
                  <Bar dataKey="papers" name="Papers" fill="#17191D" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Compact Recent Submissions & Recent Publications */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="glass-surface-strong rounded-2xl sm:rounded-3xl p-4 sm:p-6 min-w-0 overflow-hidden shadow-editorial">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base sm:text-lg font-semibold text-[#17191D]">Recent Submissions</h2>
            <Link to="/admin/submissions" className="text-xs font-medium text-[#256FA3] hover:text-[#17191D] shrink-0 no-underline">
              Manage All &rarr;
            </Link>
          </div>
          <div className="space-y-2">
            {(analytics?.recentSubmissions || []).map((sub) => (
              <div key={sub._id} className="p-3 rounded-xl sm:rounded-2xl bg-[#FFFFFF]/80 flex items-center justify-between gap-2.5 text-xs shadow-editorial-sm min-w-0">
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10.5px] text-[#256FA3] font-medium block truncate">{sub.submissionId}</span>
                  <div className="font-semibold text-[#17191D] truncate">{sub.title}</div>
                  <div className="text-[11px] text-[#777777] truncate">{sub.fullName} &bull; {sub.categoryName}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#256FA3]/12 text-[#256FA3] font-medium shrink-0 text-[10.5px]">
                  {sub.status}
                </span>
              </div>
            ))}
            {(!analytics?.recentSubmissions || analytics.recentSubmissions.length === 0) && (
              <p className="text-xs text-[#777777] py-4">No submissions recorded yet.</p>
            )}
          </div>
        </div>

        <div className="glass-surface-strong rounded-2xl sm:rounded-3xl p-4 sm:p-6 min-w-0 overflow-hidden shadow-editorial">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base sm:text-lg font-semibold text-[#17191D]">Recent Publications</h2>
            <Link to="/admin/published-papers" className="text-xs font-medium text-[#256FA3] hover:text-[#17191D] shrink-0 no-underline">
              View Archive &rarr;
            </Link>
          </div>
          <div className="space-y-2">
            {(analytics?.recentPublications || []).map((p) => (
              <div key={p._id} className="p-3 rounded-xl sm:rounded-2xl bg-[#FFFFFF]/80 flex items-center justify-between gap-2.5 text-xs shadow-editorial-sm min-w-0">
                <div className="min-w-0 flex-1">
                  <Link to={`/research/${p.slug}`} target="_blank" className="font-semibold text-[#17191D] hover:text-[#256FA3] inline-flex items-center gap-1 max-w-full no-underline">
                    <span className="truncate">{p.title}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 text-[#256FA3]" />
                  </Link>
                  <div className="text-[11px] text-[#777777] truncate">{p.authorName} &bull; {formatDate(p.publicationDate)}</div>
                </div>
                <span className="font-mono text-[11px] text-[#256FA3] shrink-0">
                  {p.downloadsCount || 0} dl
                </span>
              </div>
            ))}
            {(!analytics?.recentPublications || analytics.recentPublications.length === 0) && (
              <p className="text-xs text-[#777777] py-4">No published papers yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Papers & Activity Logs */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="glass-surface-strong rounded-2xl sm:rounded-3xl p-4 sm:p-6 min-w-0 overflow-hidden shadow-editorial">
          <h2 className="text-base sm:text-lg font-semibold text-[#17191D] mb-3">
            Most Downloaded Publications
          </h2>
          <div className="space-y-2">
            {(analytics?.topPapers || []).map((p) => (
              <div key={p._id} className="p-3 rounded-xl sm:rounded-2xl bg-[#FFFFFF]/80 flex items-center justify-between gap-3 text-xs shadow-editorial-sm min-w-0">
                <Link to={`/research/${p.slug}`} target="_blank" className="font-semibold text-[#17191D] hover:text-[#256FA3] truncate min-w-0 flex-1 no-underline">
                  {p.title}
                </Link>
                <div className="shrink-0 font-mono text-[11px] text-[#777777]">
                  {p.downloadsCount} dl / {p.viewsCount} v
                </div>
              </div>
            ))}
            {(!analytics?.topPapers || analytics.topPapers.length === 0) && (
              <p className="text-xs text-[#777777] py-4">No published papers yet.</p>
            )}
          </div>
        </div>

        <div className="glass-surface-strong rounded-2xl sm:rounded-3xl p-4 sm:p-6 min-w-0 overflow-hidden shadow-editorial">
          <h2 className="text-base sm:text-lg font-semibold text-[#17191D] mb-3">
            Recent Admin Activity
          </h2>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-0.5">
            {(analytics?.recentActivity || []).map((log) => (
              <div key={log._id} className="p-3 rounded-xl sm:rounded-2xl bg-[#FFFFFF]/80 text-xs flex items-start justify-between gap-2.5 shadow-editorial-sm min-w-0">
                <div className="min-w-0 flex-1">
                  <span className="font-mono font-medium text-[#17191D] break-words">{log.action}</span>
                  <p className="text-[11px] text-[#777777] font-normal mt-0.5 break-words">{log.details || log.entityType}</p>
                </div>
                <span className="text-[10.5px] text-[#777777] shrink-0 inline-flex items-center gap-1 whitespace-nowrap">
                  <Clock className="w-3 h-3" /> {formatDate(log.createdAt)}
                </span>
              </div>
            ))}
            {(!analytics?.recentActivity || analytics.recentActivity.length === 0) && (
              <p className="text-xs text-[#777777] py-4">No activity recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
