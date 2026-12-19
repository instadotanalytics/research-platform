import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Clock, CheckCircle2, AlertCircle, XCircle, FileText } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { ScrollReveal } from '../../components/ui/MotionPrimitives';
import { formatDate } from '../../utils/format';

const statusBadgeStyles = {
  'Pending Review': 'bg-[#EBF3FA] text-[#17191D]',
  'Under Review': 'bg-[#EBF3FA] text-[#256FA3]',
  'Revision Required': 'bg-[#EEEDE9] text-[#17191D]',
  Accepted: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-100/90 text-rose-900',
  Published: 'btn-accent',
};

const TrackSubmissionPage = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [submissionId, setSubmissionId] = useState(searchParams.get('id') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const performLookup = async (idVal, emailVal) => {
    if (!idVal.trim() || !emailVal.trim()) {
      toast.error('Please enter both Submission ID and registered email.', 'Missing Details');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.post('/public/submissions/track', {
        submissionId: idVal.trim(),
        email: emailVal.trim(),
      });
      setResult(res.data.data);
      toast.success(`Loaded submission ${res.data.data?.submissionId || ''}.`, 'Submission Found');
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg, 'Tracking Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qId = searchParams.get('id');
    const qEmail = searchParams.get('email');
    if (qId && qEmail) {
      performLookup(qId, qEmail);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(submissionId, email);
  };

  return (
    <>
      <SeoHead
        title="Track Manuscript Submission"
        description="Track the editorial status of your submitted research paper using your unique Submission ID and registered email."
        canonicalPath="/track-submission"
      />
      <GlassPageHeader
        badge="Editorial Status Lookup"
        title="Track Your Submission"
        subtitle="Enter your unique Submission ID and registered author email address to check live editorial progress."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-8">
        <ScrollReveal>
          <form noValidate onSubmit={handleSubmit} className="glass-surface-strong rounded-[2rem] p-6 sm:p-8 shadow-editorial">
            <div className="grid sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Submission ID *
                </label>
                <input
                  type="text"
                  required
                  value={submissionId}
                  onChange={(e) => setSubmissionId(e.target.value)}
                  placeholder="e.g., MPRI-2026-DEMO01"
                  className="w-full px-4 py-2.5 text-sm font-mono rounded-2xl glass-input"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Registered Author Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="author@example.edu"
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-accent w-full py-2.5 rounded-2xl text-sm font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  {loading ? '...' : 'Track'}
                </button>
              </div>
            </div>
            {error && <p className="mt-3 text-sm text-rose-700 font-medium">{error}</p>}
          </form>
        </ScrollReveal>

        {result && (
          <Tilt3DCard maxTilt={2.5} className="glass-surface-strong rounded-[2rem] p-6 sm:p-8 space-y-6 shadow-editorial">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4">
              <div>
                <span className="font-mono text-xs text-[#256FA3] font-medium">{result.submissionId}</span>
                <h2 className="text-2xl font-semibold text-[#17191D] mt-1">{result.title}</h2>
                <p className="text-xs font-normal text-[#777777] mt-1">
                  Submitted by <span className="font-semibold text-[#17191D]">{result.fullName}</span> ({result.institution}) on{' '}
                  {formatDate(result.createdAt)}
                </p>
              </div>
              <span
                className={`px-4 py-1.5 rounded-full text-xs font-medium ${
                  statusBadgeStyles[result.status] || 'bg-[#FFFFFF]/80 text-[#17191D]'
                }`}
              >
                {result.status}
              </span>
            </div>

            {result.authorFeedback && (
              <div className="rounded-2xl bg-[#F7F6F3] p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17191D] mb-1">
                  Editorial Feedback
                </h3>
                <p className="text-sm font-normal text-[#555555] whitespace-pre-line">{result.authorFeedback}</p>
              </div>
            )}

            {result.publishedPaper?.slug && (
              <div className="rounded-2xl bg-[#EBF3FA] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[#17191D] text-sm font-medium">
                  <CheckCircle2 className="w-5 h-5 text-[#256FA3]" />
                  Your paper is published and publicly accessible!
                </div>
                <Link
                  to={`/research/${result.publishedPaper.slug}`}
                  className="btn-accent inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium"
                >
                  <FileText className="w-3.5 h-3.5" /> View Published Paper
                </Link>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#777777] mb-3">
                Status History
              </h3>
              <div className="space-y-3">
                {(result.statusHistory || []).map((entry, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm rounded-2xl bg-[#FFFFFF]/75 p-3.5 shadow-editorial-sm">
                    <div className="mt-0.5">
                      {entry.status === 'Rejected' ? (
                        <XCircle className="w-4 h-4 text-rose-600" />
                      ) : entry.status === 'Revision Required' ? (
                        <AlertCircle className="w-4 h-4 text-[#256FA3]" />
                      ) : entry.status === 'Accepted' || entry.status === 'Published' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#17191D]" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#256FA3]" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-[#17191D]">
                        {entry.status}{' '}
                        <span className="text-xs font-normal text-[#777777]">
                          &bull; {formatDate(entry.changedAt)}
                        </span>
                      </div>
                      {entry.note && <p className="text-xs font-normal text-[#777777] mt-0.5">{entry.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Tilt3DCard>
        )}
      </div>
    </>
  );
};

export default TrackSubmissionPage;
