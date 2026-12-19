import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Cpu, Play, Save, ShieldCheck, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AdminActionButton from '../../components/admin/AdminActionButton';
import FormattedAiResponse from '../../components/ai/FormattedAiResponse';
import { formatDate } from '../../utils/format';

const AdminAiSettingsPage = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testPrompt, setTestPrompt] = useState('List 3 current research focus areas of Meridian Press from the database.');
  const [testReply, setTestReply] = useState('');

  const [aiSettings, setAiSettings] = useState(null);
  const [models, setModels] = useState([]);
  const [toolsCatalog, setToolsCatalog] = useState([]);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [telemetry, setTelemetry] = useState({
    totalCalls: 0,
    callsToday: 0,
    quotaErrors: 0,
    recentLogs: [],
  });

  const loadSettings = () => {
    setLoading(true);
    api
      .get('/admin/ai/settings')
      .then((res) => {
        const d = res.data.data;
        setAiSettings(d.aiAssistant);
        setModels(d.supportedModels || []);
        setToolsCatalog(d.toolsCatalog || []);
        setEnvConfigured(Boolean(d.envConfigured));
        setTelemetry(d.telemetry || {});
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Unable to load AI settings.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const toggleTool = (key) => {
    setAiSettings((prev) => {
      const current = prev.enabledTools || [];
      const next = current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key];
      return { ...prev, enabledTools: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!aiSettings.enabledTools?.length) {
      toast.error('Keep at least one AI research tool enabled.', 'Validation Error');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put('/admin/ai/settings', aiSettings);
      setAiSettings(res.data.data);
      toast.success('AI Research Assistant configuration saved cleanly.', 'AI Settings Updated');
      loadSettings();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update AI settings.'), 'Save Error');
    } finally {
      setSaving(false);
    }
  };

  const handleRunTest = async () => {
    if (testing || !testPrompt.trim()) return;
    setTesting(true);
    setTestReply('');
    try {
      const res = await api.post('/admin/ai/assist', {
        tool: 'chat',
        prompt: testPrompt.trim(),
      });
      setTestReply(res.data.data.reply);
      toast.success(`Gemini test responded via ${res.data.data.modelUsed}.`, 'Gemini Connected');
      loadSettings();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gemini test request failed.'), 'Gemini Test Failed');
    } finally {
      setTesting(false);
    }
  };

  if (loading || !aiSettings) {
    return <div className="p-6 glass-surface rounded-3xl">Loading Gemini AI configuration...</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="glass-surface-strong rounded-3xl p-6 flex flex-wrap items-center justify-between gap-3 shadow-editorial">
        <div>
          <h1 className="text-2xl font-semibold text-[#17191D]">Google Gemini AI Assistant Settings</h1>
          <p className="text-xs text-[#777777] mt-0.5">
            Configure model preferences, public access, usage controls, and enabled scholarly tools.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium ${
            envConfigured ? 'bg-[#256FA3]/15 text-[#256FA3]' : 'bg-rose-50 text-rose-700'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          {envConfigured ? 'Server .env Key Active' : 'GEMINI_API_KEY Missing in .env'}
        </span>
      </div>

      {/* Usage Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#FFFFFF] rounded-2xl p-4 shadow-editorial-sm">
          <div className="text-[11px] font-medium text-[#777777]">Total AI Queries</div>
          <div className="text-2xl font-semibold text-[#17191D] mt-1">{telemetry.totalCalls || 0}</div>
        </div>
        <div className="bg-[#FFFFFF] rounded-2xl p-4 shadow-editorial-sm">
          <div className="text-[11px] font-medium text-[#777777]">Queries Today</div>
          <div className="text-2xl font-semibold text-[#256FA3] mt-1">{telemetry.callsToday || 0}</div>
        </div>
        <div className="bg-[#FFFFFF] rounded-2xl p-4 shadow-editorial-sm">
          <div className="text-[11px] font-medium text-[#777777]">Daily Public Cap</div>
          <div className="text-2xl font-semibold text-[#17191D] mt-1">{aiSettings.dailyPublicRequestCap || 250}</div>
        </div>
        <div className="bg-[#FFFFFF] rounded-2xl p-4 shadow-editorial-sm">
          <div className="text-[11px] font-medium text-[#777777]">Quota / Billing Alerts</div>
          <div className="text-2xl font-semibold text-[#17191D] mt-1">{telemetry.quotaErrors || 0}</div>
        </div>
      </div>

      {/* Configuration Form */}
      <form onSubmit={handleSave} className="glass-surface-strong rounded-3xl p-6 space-y-6 shadow-editorial">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="p-4 rounded-2xl bg-[#F7F6F3] flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#17191D]">Enable AI Research Assistant</div>
              <div className="text-[11px] text-[#777777]">Master toggle for the website AI workspace</div>
            </div>
            <input
              type="checkbox"
              checked={aiSettings.enabled !== false}
              onChange={(e) => setAiSettings({ ...aiSettings, enabled: e.target.checked })}
            />
          </label>

          <label className="p-4 rounded-2xl bg-[#F7F6F3] flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#17191D]">Allow Public Visitor Access</div>
              <div className="text-[11px] text-[#777777]">Turn off to restrict AI strictly to Admin Console</div>
            </div>
            <input
              type="checkbox"
              checked={aiSettings.allowPublicAccess !== false}
              onChange={(e) => setAiSettings({ ...aiSettings, allowPublicAccess: e.target.checked })}
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Gemini Model</label>
            <select
              value={aiSettings.model || 'gemini-4-hydrogen'}
              onChange={(e) => setAiSettings({ ...aiSettings, model: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Temperature (0–1.5)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="1.5"
              value={aiSettings.temperature ?? 0.4}
              onChange={(e) => setAiSettings({ ...aiSettings, temperature: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Daily Public Cap</label>
            <input
              type="number"
              min="1"
              max="10000"
              value={aiSettings.dailyPublicRequestCap ?? 250}
              onChange={(e) => setAiSettings({ ...aiSettings, dailyPublicRequestCap: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Max Output Tokens</label>
            <input
              type="number"
              min="200"
              max="4096"
              value={aiSettings.maxOutputTokens ?? 1400}
              onChange={(e) => setAiSettings({ ...aiSettings, maxOutputTokens: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase text-[#777777] mb-1">Welcome Greeting</label>
            <input
              value={aiSettings.welcomeMessage || ''}
              onChange={(e) => setAiSettings({ ...aiSettings, welcomeMessage: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-2xl glass-input"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase text-[#777777] mb-2">
            Enabled Research Assistant Capabilities
          </label>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {toolsCatalog.map((tool) => {
              const checked = (aiSettings.enabledTools || []).includes(tool.key);
              return (
                <label
                  key={tool.key}
                  className={`p-3 rounded-2xl flex items-start gap-2.5 cursor-pointer text-xs ${
                    checked ? 'bg-[#256FA3]/10 text-[#17191D]' : 'bg-[#F7F6F3] text-[#777777]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTool(tool.key)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-semibold">{tool.label}</div>
                    <div className="text-[11px] opacity-80 leading-snug">{tool.description}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <AdminActionButton type="submit" loading={saving} loadingText="Saving AI Settings" icon={Save}>
          Save AI Configuration
        </AdminActionButton>
      </form>

      {/* Live Backend Gemini Verification Tool */}
      <div className="glass-surface-strong rounded-3xl p-6 space-y-4 shadow-editorial">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#256FA3]" />
          <h2 className="text-lg font-semibold text-[#17191D]">Test Live Gemini Connection</h2>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            value={testPrompt}
            onChange={(e) => setTestPrompt(e.target.value)}
            placeholder="Enter a live test prompt grounded in the website database..."
            className="flex-1 px-4 py-2.5 text-sm rounded-2xl glass-input"
          />
          <AdminActionButton
            type="button"
            loading={testing}
            loadingText="Querying Gemini"
            icon={Play}
            onClick={handleRunTest}
          >
            Run Live Test
          </AdminActionButton>
        </div>
        {testReply && (
          <div className="p-4 rounded-2xl bg-[#F7F6F3]">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#256FA3] mb-1.5 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Live Gemini Response
            </div>
            <FormattedAiResponse content={testReply} />
          </div>
        )}
      </div>

      {/* Recent Usage Logs */}
      <div className="glass-surface-strong rounded-3xl p-6 shadow-editorial">
        <h2 className="text-lg font-semibold text-[#17191D] mb-3">Recent AI Assistant Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-[#777777] uppercase">
                <th className="p-2.5">Tool</th>
                <th className="p-2.5">Prompt Preview</th>
                <th className="p-2.5">Model</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5">Time</th>
              </tr>
            </thead>
            <tbody>
              {(telemetry.recentLogs || []).map((log) => (
                <tr key={log._id} className="border-t border-[#DCDDDF]/40">
                  <td className="p-2.5 font-mono font-medium text-[#17191D]">{log.tool}</td>
                  <td className="p-2.5 text-[#777777] max-w-sm truncate">{log.promptPreview || log.paperTitle || '—'}</td>
                  <td className="p-2.5 font-mono">{log.modelUsed}</td>
                  <td className="p-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                        log.status === 'success' ? 'bg-[#256FA3]/15 text-[#256FA3]' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="p-2.5 text-[#777777] whitespace-nowrap">{formatDate(log.updatedAt)}</td>
                </tr>
              ))}
              {(!telemetry.recentLogs || telemetry.recentLogs.length === 0) && (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-[#777777]">
                    No AI assistant queries logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminAiSettingsPage;
