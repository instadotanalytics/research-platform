import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  MessagesSquare,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import api, { buildApiUrl, getErrorMessage } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import AdminActionButton from '../../components/admin/AdminActionButton';
import { TAWK_PROPERTY_ID, TAWK_WIDGET_ID } from '../../services/tawkService';
import { formatDate } from '../../utils/format';

const STATUS_BADGE = {
  active: 'bg-[#256FA3]/12 text-[#256FA3]',
  offline_message: 'bg-amber-50 text-amber-800',
  ended: 'bg-[#EEEDE9] text-[#555555]',
  resolved: 'bg-emerald-50 text-emerald-700',
};

const AdminLiveChatPage = () => {
  const { toast } = useToast();
  const { refreshSite } = useSite();

  const [tab, setTab] = useState('chats');
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [stats, setStats] = useState({
    totalSessions: 0,
    activeSessions: 0,
    offlineMessages: 0,
    resolvedSessions: 0,
    totalMessages: 0,
  });

  const [chatSettings, setChatSettings] = useState({
    enabled: true,
    showOnAdminPages: false,
    saveChatsToDb: true,
    propertyId: TAWK_PROPERTY_ID,
    widgetId: TAWK_WIDGET_ID,
    widgetTitle: 'Meridian Press Editorial Support',
    hasWebhookSecret: false,
  });
  const [webhookSecretInput, setWebhookSecretInput] = useState('');
  const [clearSecret, setClearSecret] = useState(false);

  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [sessionDraft, setSessionDraft] = useState({
    status: 'active',
    visitorName: '',
    visitorEmail: '',
    adminNotes: '',
  });

  const loadOverview = async (overrideSearch = searchQuery, overrideStatus = statusFilter) => {
    setLoading(true);
    try {
      const params = {};
      if (overrideSearch.trim()) params.q = overrideSearch.trim();
      if (overrideStatus) params.status = overrideStatus;

      const res = await api.get('/admin/live-chat', { params });
      const d = res.data.data;
      setChatSettings(d.settings);
      setStats(d.stats || {});
      const list = d.sessions || [];
      setSessions(list);

      const keep = list.find((s) => s._id === selectedSessionId) || list[0] || null;
      if (keep) {
        setSelectedSessionId(keep._id);
        setSessionDraft({
          status: keep.status || 'active',
          visitorName: keep.visitorName || '',
          visitorEmail: keep.visitorEmail || '',
          adminNotes: keep.adminNotes || '',
        });
      } else {
        setSelectedSessionId('');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load Live Chat console data.'), 'Load Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview('', '');
  }, []);

  const selectedSession = sessions.find((s) => s._id === selectedSessionId) || null;

  const handleSelectSession = (sess) => {
    setSelectedSessionId(sess._id);
    setConfirmDeleteId('');
    setSessionDraft({
      status: sess.status || 'active',
      visitorName: sess.visitorName || '',
      visitorEmail: sess.visitorEmail || '',
      adminNotes: sess.adminNotes || '',
    });
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (savingSettings) return;
    if (!chatSettings.propertyId.trim() || !chatSettings.widgetId.trim()) {
      toast.error('Both Tawk.to Property ID and Widget ID are required.', 'Validation Error');
      return;
    }

    setSavingSettings(true);
    try {
      const payload = {
        ...chatSettings,
        clearWebhookSecret: clearSecret,
      };
      if (webhookSecretInput.trim()) {
        payload.webhookSecret = webhookSecretInput.trim();
      }
      const res = await api.put('/admin/live-chat/settings', payload);
      setChatSettings(res.data.data);
      setWebhookSecretInput('');
      setClearSecret(false);
      await refreshSite();
      toast.success('Tawk.to live chat configuration saved cleanly.', 'Live Chat Updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save Tawk.to configuration.'), 'Save Error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveSession = async (e) => {
    e.preventDefault();
    if (!selectedSession || savingSession) return;
    setSavingSession(true);
    try {
      const res = await api.put(`/admin/live-chat/sessions/${selectedSession._id}`, sessionDraft);
      const updated = res.data.data;
      setSessions((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      toast.success('Visitor chat status and internal notes saved.', 'Session Updated');
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to update chat session.'), 'Update Error');
    } finally {
      setSavingSession(false);
    }
  };

  const handleDeleteSession = async (id) => {
    if (!id || deletingId) return;
    setDeletingId(id);
    try {
      await api.delete(`/admin/live-chat/sessions/${id}`);
      toast.success('Archived chat session removed cleanly.', 'Session Deleted');
      setConfirmDeleteId('');
      loadOverview();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete chat session.'), 'Delete Error');
    } finally {
      setDeletingId('');
    }
  };

  const copyValue = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard.`, 'Copied');
    } catch {
      toast.info(text, label);
    }
  };

  const embedUrl = `https://embed.tawk.to/${chatSettings.propertyId || TAWK_PROPERTY_ID}/${
    chatSettings.widgetId || TAWK_WIDGET_ID
  }`;
  const webhookUrl = buildApiUrl('/public/live-chat/webhook');
  const fullWebhookUrl =
    webhookUrl.startsWith('http://') || webhookUrl.startsWith('https://')
      ? webhookUrl
      : typeof window !== 'undefined'
      ? `${window.location.origin}${webhookUrl}`
      : webhookUrl;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#FFFFFF] rounded-3xl p-5 sm:p-7 shadow-editorial flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-sans text-xl sm:text-2xl font-semibold text-[#17191D]">
            Tawk.to Live Chat &amp; Visitor Archive
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] mt-1">
            Review archived visitor chats saved to MongoDB, manage tawk.to widget visibility, and launch the live agent inbox.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium ${
              chatSettings.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-[#EEEDE9] text-[#555555]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {chatSettings.enabled ? 'Public Widget Active' : 'Public Widget Paused'}
          </span>

          <a
            href="https://dashboard.tawk.to/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium no-underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open tawk.to Agent Inbox
          </a>
        </div>
      </div>

      {/* Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 shadow-editorial">
          <p className="text-xs text-[#777777]">Saved Chat Sessions</p>
          <p className="font-sans text-2xl sm:text-3xl font-semibold text-[#17191D] mt-1">
            {stats.totalSessions || 0}
          </p>
        </div>
        <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 shadow-editorial">
          <p className="text-xs text-[#777777]">Saved Messages</p>
          <p className="font-sans text-2xl sm:text-3xl font-semibold text-[#256FA3] mt-1">
            {stats.totalMessages || 0}
          </p>
        </div>
        <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 shadow-editorial">
          <p className="text-xs text-[#777777]">Active / Offline</p>
          <p className="font-sans text-2xl sm:text-3xl font-semibold text-[#17191D] mt-1">
            {(stats.activeSessions || 0) + (stats.offlineMessages || 0)}
          </p>
        </div>
        <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 shadow-editorial">
          <p className="text-xs text-[#777777]">Admin Console Widget</p>
          <p className="font-sans text-sm sm:text-base font-semibold text-[#17191D] mt-2">
            {chatSettings.showOnAdminPages ? 'Shown in Admin' : 'Hidden in Admin'}
          </p>
        </div>
      </div>

      {/* Tabs + Quick Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-full bg-[#EEEDE9]">
          <button
            type="button"
            onClick={() => setTab('chats')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
              tab === 'chats' ? 'bg-[#FFFFFF] text-[#17191D] shadow-sm' : 'text-[#555555] hover:text-[#17191D]'
            }`}
          >
            <MessagesSquare className="w-3.5 h-3.5 text-[#256FA3]" />
            Saved Visitor Chats ({stats.totalSessions || 0})
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
              tab === 'settings' ? 'bg-[#FFFFFF] text-[#17191D] shadow-sm' : 'text-[#555555] hover:text-[#17191D]'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5 text-[#256FA3]" />
            Widget Settings &amp; Webhook
          </button>
        </div>

        <button
          type="button"
          onClick={() => loadOverview()}
          disabled={loading}
          className="btn-surface inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* TAB 1: Saved Visitor Chats Inbox */}
      {tab === 'chats' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Session List */}
          <div className="lg:col-span-5 bg-[#FFFFFF] rounded-3xl p-4 sm:p-5 shadow-editorial flex flex-col gap-3.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadOverview(searchQuery, statusFilter);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search visitor name, email, or chat text..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl glass-input"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#17191D] text-[#FFFFFF] text-xs font-medium hover:bg-[#256FA3] transition-colors shrink-0"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {[
                { key: '', label: 'All' },
                { key: 'active', label: 'Active' },
                { key: 'offline_message', label: 'Offline' },
                { key: 'ended', label: 'Ended' },
                { key: 'resolved', label: 'Resolved' },
              ].map((st) => (
                <button
                  key={st.key || 'all'}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st.key);
                    loadOverview(searchQuery, st.key);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    statusFilter === st.key
                      ? 'bg-[#256FA3] text-[#FFFFFF]'
                      : 'bg-[#F7F6F3] text-[#555555] hover:bg-[#EEEDE9]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {loading ? (
                <div className="py-10 text-center text-xs text-[#777777]">Loading visitor chat logs...</div>
              ) : sessions.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-2xl bg-[#F7F6F3] space-y-2">
                  <MessageCircle className="w-7 h-7 text-[#256FA3] mx-auto" />
                  <p className="text-xs font-semibold text-[#17191D]">No visitor chat sessions archived yet</p>
                  <p className="text-[11px] text-[#777777] leading-relaxed">
                    When website visitors send messages or offline inquiries in the bottom-right tawk.to widget, transcripts automatically save here in MongoDB.
                  </p>
                </div>
              ) : (
                sessions.map((sess) => {
                  const isActive = sess._id === selectedSessionId;
                  const lastMsg = sess.messages?.[sess.messages.length - 1];
                  return (
                    <button
                      key={sess._id}
                      type="button"
                      onClick={() => handleSelectSession(sess)}
                      className={`w-full text-left p-3.5 rounded-2xl transition-colors ${
                        isActive ? 'bg-[#256FA3]/10 ring-1 ring-[#256FA3]/30' : 'bg-[#F7F6F3] hover:bg-[#EEEDE9]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#17191D] truncate">
                            {sess.visitorName || 'Website Visitor'}
                          </div>
                          {sess.visitorEmail && (
                            <div className="text-[11px] text-[#777777] truncate">{sess.visitorEmail}</div>
                          )}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${
                            STATUS_BADGE[sess.status] || STATUS_BADGE.active
                          }`}
                        >
                          {sess.status?.replace('_', ' ')}
                        </span>
                      </div>

                      {lastMsg && (
                        <p className="text-[11px] text-[#555555] line-clamp-2 mt-1.5 leading-snug">
                          <span className="font-medium text-[#17191D]">
                            {lastMsg.sender === 'agent' ? 'Agent: ' : lastMsg.sender === 'visitor' ? 'User: ' : ''}
                          </span>
                          {lastMsg.text}
                        </p>
                      )}

                      <div className="mt-2 flex items-center justify-between text-[10px] text-[#777777]">
                        <span className="truncate max-w-[160px]">{sess.pageUrl || '/'}</span>
                        <span>
                          {(sess.messages || []).length} msg{(sess.messages || []).length === 1 ? '' : 's'} &bull;{' '}
                          {formatDate(sess.lastMessageAt || sess.updatedAt)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Session Transcript & Notes */}
          <div className="lg:col-span-7 bg-[#FFFFFF] rounded-3xl p-4 sm:p-6 shadow-editorial flex flex-col gap-4">
            {!selectedSession ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-2.5">
                <div className="w-12 h-12 rounded-2xl bg-[#F7F6F3] flex items-center justify-center text-[#256FA3]">
                  <MessagesSquare className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-[#17191D]">Select a chat session to inspect its saved transcript</p>
                <p className="text-xs text-[#777777] max-w-md">
                  Visitor messages, offline inquiries, and agent replies captured via the tawk.to widget or cloud webhook appear here cleanly.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#DCDDDF]/60">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#F7F6F3] flex items-center justify-center text-[#256FA3] shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-sans text-base font-semibold text-[#17191D] truncate">
                        {selectedSession.visitorName || 'Website Visitor'}
                      </h2>
                      <p className="text-xs text-[#777777] truncate">
                        {selectedSession.visitorEmail || 'No email captured'} &bull; Session:{' '}
                        <span className="font-mono text-[11px]">{selectedSession.sessionKey}</span>
                      </p>
                      <p className="text-[11px] text-[#777777] mt-0.5 truncate">
                        Source Page: <span className="text-[#256FA3]">{selectedSession.pageUrl || '/'}</span>
                      </p>
                    </div>
                  </div>

                  {confirmDeleteId === selectedSession._id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(selectedSession._id)}
                        disabled={Boolean(deletingId)}
                        className="px-3 py-1.5 rounded-full bg-rose-600 text-[#FFFFFF] text-xs font-medium"
                      >
                        {deletingId ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId('')}
                        className="px-3 py-1.5 rounded-full bg-[#EEEDE9] text-[#17191D] text-xs font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedSession._id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-medium transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  )}
                </div>

                {/* Transcript Timeline */}
                <div className="bg-[#F7F6F3] rounded-2xl p-4 space-y-3 max-h-[300px] overflow-y-auto">
                  {(selectedSession.messages || []).length === 0 ? (
                    <p className="text-xs text-[#777777] text-center py-4">No individual text messages recorded yet.</p>
                  ) : (
                    selectedSession.messages.map((m, idx) => (
                      <div
                        key={`${idx}-${m.createdAt}`}
                        className={`flex flex-col ${
                          m.sender === 'visitor'
                            ? 'items-end'
                            : m.sender === 'agent'
                            ? 'items-start'
                            : 'items-center'
                        }`}
                      >
                        {m.sender === 'system' ? (
                          <span className="px-3 py-1 rounded-full bg-[#EEEDE9] text-[10.5px] text-[#555555]">
                            {m.text}
                          </span>
                        ) : (
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                              m.sender === 'visitor'
                                ? 'bg-[#256FA3] text-[#FFFFFF] rounded-br-sm'
                                : 'bg-[#FFFFFF] text-[#17191D] rounded-bl-sm'
                            }`}
                          >
                            <div
                              className={`text-[10px] font-medium mb-0.5 ${
                                m.sender === 'visitor' ? 'text-white/80' : 'text-[#256FA3]'
                              }`}
                            >
                              {m.sender === 'visitor' ? selectedSession.visitorName || 'Visitor' : 'Support Agent'}
                            </div>
                            <p className="whitespace-pre-wrap break-words">{m.text}</p>
                            <div
                              className={`text-[9.5px] mt-1 ${
                                m.sender === 'visitor' ? 'text-white/75' : 'text-[#777777]'
                              }`}
                            >
                              {m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Admin Notes & Status Form */}
                <form onSubmit={handleSaveSession} className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-wider text-[#777777] mb-1">
                        Session Status
                      </label>
                      <select
                        value={sessionDraft.status}
                        onChange={(e) => setSessionDraft((p) => ({ ...p, status: e.target.value }))}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        <option value="active">Active</option>
                        <option value="offline_message">Offline Message</option>
                        <option value="ended">Ended</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-wider text-[#777777] mb-1">
                        Visitor Name
                      </label>
                      <input
                        type="text"
                        value={sessionDraft.visitorName}
                        onChange={(e) => setSessionDraft((p) => ({ ...p, visitorName: e.target.value }))}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-wider text-[#777777] mb-1">
                        Visitor Email
                      </label>
                      <input
                        type="email"
                        value={sessionDraft.visitorEmail}
                        onChange={(e) => setSessionDraft((p) => ({ ...p, visitorEmail: e.target.value }))}
                        placeholder="visitor@example.org"
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-wider text-[#777777] mb-1">
                      Internal Editorial Review Notes
                    </label>
                    <textarea
                      rows={2}
                      value={sessionDraft.adminNotes}
                      onChange={(e) => setSessionDraft((p) => ({ ...p, adminNotes: e.target.value }))}
                      placeholder="Add follow-up notes or action items for this visitor inquiry..."
                      className="w-full px-3.5 py-2 text-xs rounded-xl glass-input resize-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <a
                      href="https://dashboard.tawk.to/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#256FA3] hover:underline inline-flex items-center gap-1 no-underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Reply live inside tawk.to Agent Inbox
                    </a>
                    <AdminActionButton
                      type="submit"
                      loading={savingSession}
                      loadingText="Saving..."
                      icon={Save}
                    >
                      Save Session Record
                    </AdminActionButton>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Tawk.to Configuration & Webhook */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-[#FFFFFF] rounded-3xl p-5 sm:p-7 shadow-editorial space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <label className="flex items-center justify-between p-4 rounded-2xl bg-[#F7F6F3] cursor-pointer gap-3">
              <div>
                <div className="text-sm font-semibold text-[#17191D]">Enable on Public Site</div>
                <div className="text-xs text-[#777777]">Show floating live chat widget to visitors</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(chatSettings.enabled)}
                onChange={(e) => setChatSettings((p) => ({ ...p, enabled: e.target.checked }))}
                className="w-4 h-4 accent-[#256FA3] shrink-0"
              />
            </label>

            <label className="flex items-center justify-between p-4 rounded-2xl bg-[#F7F6F3] cursor-pointer gap-3">
              <div>
                <div className="text-sm font-semibold text-[#17191D]">Show Inside Admin Console</div>
                <div className="text-xs text-[#777777]">Optionally display widget inside Admin pages</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(chatSettings.showOnAdminPages)}
                onChange={(e) => setChatSettings((p) => ({ ...p, showOnAdminPages: e.target.checked }))}
                className="w-4 h-4 accent-[#256FA3] shrink-0"
              />
            </label>

            <label className="flex items-center justify-between p-4 rounded-2xl bg-[#F7F6F3] cursor-pointer gap-3">
              <div>
                <div className="text-sm font-semibold text-[#17191D]">Auto-Save Chats to DB</div>
                <div className="text-xs text-[#777777]">Store visitor &amp; agent messages in MongoDB</div>
              </div>
              <input
                type="checkbox"
                checked={chatSettings.saveChatsToDb !== false}
                onChange={(e) => setChatSettings((p) => ({ ...p, saveChatsToDb: e.target.checked }))}
                className="w-4 h-4 accent-[#256FA3] shrink-0"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                Tawk.to Property ID
              </label>
              <input
                type="text"
                value={chatSettings.propertyId || ''}
                onChange={(e) => setChatSettings((p) => ({ ...p, propertyId: e.target.value }))}
                className="w-full px-4 py-2.5 text-sm font-mono rounded-2xl glass-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                Tawk.to Widget ID
              </label>
              <input
                type="text"
                value={chatSettings.widgetId || ''}
                onChange={(e) => setChatSettings((p) => ({ ...p, widgetId: e.target.value }))}
                className="w-full px-4 py-2.5 text-sm font-mono rounded-2xl glass-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                Support Channel Label
              </label>
              <input
                type="text"
                value={chatSettings.widgetTitle || ''}
                onChange={(e) => setChatSettings((p) => ({ ...p, widgetTitle: e.target.value }))}
                className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777]">
                  Webhook Secret (Optional)
                </label>
                {chatSettings.hasWebhookSecret && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" /> Secret Stored
                  </span>
                )}
              </div>
              <input
                type="password"
                value={webhookSecretInput}
                onChange={(e) => setWebhookSecretInput(e.target.value)}
                placeholder={
                  chatSettings.hasWebhookSecret ? 'Enter new secret to replace existing' : 'Enter tawk.to webhook secret'
                }
                className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
              />
              {chatSettings.hasWebhookSecret && (
                <label className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-[#777777] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clearSecret}
                    onChange={(e) => setClearSecret(e.target.checked)}
                    className="accent-[#256FA3]"
                  />
                  Clear saved webhook secret
                </label>
              )}
            </div>
          </div>

          {/* Read-only Script & Webhook Endpoints */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F7F6F3] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#17191D]">Active Tawk.to Embed URL</span>
                <button
                  type="button"
                  onClick={() => copyValue(embedUrl, 'Embed URL')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF] text-[11px] font-medium text-[#17191D] hover:bg-[#EEEDE9]"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <p className="text-[11px] font-mono text-[#555555] break-all">{embedUrl}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F6F3] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#17191D]">Server Webhook URL (Optional Cloud Sync)</span>
                <button
                  type="button"
                  onClick={() => copyValue(fullWebhookUrl, 'Webhook URL')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF] text-[11px] font-medium text-[#17191D] hover:bg-[#EEEDE9]"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <p className="text-[11px] font-mono text-[#555555] break-all">{fullWebhookUrl}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                setChatSettings((p) => ({
                  ...p,
                  propertyId: TAWK_PROPERTY_ID,
                  widgetId: TAWK_WIDGET_ID,
                }))
              }
              className="btn-surface inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Official IDs
            </button>

            <AdminActionButton
              type="submit"
              loading={savingSettings}
              loadingText="Saving..."
              icon={Save}
            >
              Save Tawk.to Configuration
            </AdminActionButton>
          </div>
        </form>
      )}
    </div>
  );
};

export default AdminLiveChatPage;
