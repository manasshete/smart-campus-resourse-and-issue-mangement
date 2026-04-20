import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';

export default function AdminSettingsPage() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => (await api.get('/api/admin/settings')).data?.data,
  });

  const [systemName, setSystemName] = useState('');
  const [maxH, setMaxH] = useState(4);
  const [advDays, setAdvDays] = useState(14);
  const [cancelH, setCancelH] = useState(2);
  const [emails, setEmails] = useState([]);
  const [emailInput, setEmailInput] = useState('');
  const [crit, setCrit] = useState(true);
  const [unres, setUnres] = useState(false);
  const [conflict, setConflict] = useState(true);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetPhrase, setResetPhrase] = useState('');
  const [confirmTok, setConfirmTok] = useState('');

  useEffect(() => {
    const d = q.data;
    if (!d) return;
    setSystemName(d.systemName || '');
    setMaxH(d.maxBookingDurationHours ?? 4);
    setAdvDays(d.advanceBookingDays ?? 14);
    setCancelH(d.bookingCancellationHours ?? 2);
    setEmails(d.maintenanceNotificationEmails || []);
    setCrit(d.emailOnCriticalIssue ?? true);
    setUnres(d.emailOnUnresolved48h ?? false);
    setConflict(d.emailOnBookingConflict ?? true);
  }, [q.data]);

  const saveMut = useMutation({
    mutationFn: (payload) => api.put('/api/admin/settings', payload),
    onSuccess: () => {
      toast.success('Settings saved.');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Save failed'),
  });

  function saveConfig(e) {
    e.preventDefault();
    saveMut.mutate({
      systemName,
      maxBookingDurationHours: Number(maxH),
      advanceBookingDays: Number(advDays),
      bookingCancellationHours: Number(cancelH),
    });
  }

  function saveNotifications(e) {
    e.preventDefault();
    saveMut.mutate({
      maintenanceNotificationEmails: emails,
      emailOnCriticalIssue: crit,
      emailOnUnresolved48h: unres,
      emailOnBookingConflict: conflict,
    });
  }

  async function exportAll() {
    try {
      const res = await api.get('/api/admin/system/export-data');
      const blob = new Blob([JSON.stringify(res.data?.data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scrims-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Download started.');
    } catch {
      toast.error('Export failed.');
    }
  }

  async function clearOldIssues() {
    try {
      const res = await api.post('/api/admin/system/clear-old-issues');
      toast.success(res.data?.message || 'Cleared.');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed.');
    }
  }

  async function requestResetToken() {
    try {
      const res = await api.post('/api/admin/system/reset-token');
      const tok = res.data?.data?.confirmToken;
      setConfirmTok(tok || '');
      toast.success('Confirmation token generated (valid 5 minutes).');
    } catch {
      toast.error('Could not issue token.');
    }
  }

  async function runReset() {
    try {
      await api.post('/api/admin/system/reset', {
        confirmToken: confirmTok,
        phrase: resetPhrase,
      });
      toast.success('System data reset.');
      setResetOpen(false);
      setResetPhrase('');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Reset failed.');
    }
  }

  function addEmail(e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const v = emailInput.trim();
    if (!v || !v.includes('@')) return;
    if (!emails.includes(v)) setEmails([...emails, v]);
    setEmailInput('');
  }

  return (
    <div className="max-w-2xl mx-auto space-y-10 pb-24">
      <header>
        <h1 className="text-4xl font-bold text-primary mb-2">Admin settings</h1>
        <p className="text-on_surface_variant font-medium">System-wide configuration.</p>
      </header>

      <form onSubmit={saveConfig} className="bg-white rounded-xl p-8 shadow-ambient space-y-6">
        <h2 className="text-lg font-black text-primary uppercase tracking-widest text-xs">System configuration</h2>
        <Field label="System name" value={systemName} onChange={setSystemName} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <NumberField label="Max booking duration" suffix="hours" value={maxH} onChange={setMaxH} />
          <NumberField label="Advance booking window" suffix="days" value={advDays} onChange={setAdvDays} />
          <NumberField label="Cancellation notice" suffix="hours" value={cancelH} onChange={setCancelH} />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-br from-primary to-primary_container text-white font-black text-sm shadow-lg"
        >
          Save configuration
        </button>
      </form>

      <form onSubmit={saveNotifications} className="bg-white rounded-xl p-8 shadow-ambient space-y-6">
        <h2 className="text-lg font-black text-primary uppercase tracking-widest text-xs">Notifications</h2>
        <div>
          <label className="text-xs font-bold uppercase text-primary_fixed_variant block mb-2">
            Maintenance notification emails
          </label>
          <input
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            onKeyDown={addEmail}
            placeholder="email@campus.edu — press Enter"
            className="w-full px-4 py-3 rounded-lg bg-surface_container_highest focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm"
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {emails.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmails(emails.filter((x) => x !== em))}
                className="px-3 py-1 rounded-full bg-surface_container_high text-xs font-bold text-primary"
              >
                {em} ×
              </button>
            ))}
          </div>
        </div>
        <ToggleRow label="Email on new critical issue" checked={crit} onChange={setCrit} />
        <ToggleRow label="Email on unresolved issue &gt; 48hrs" checked={unres} onChange={setUnres} />
        <ToggleRow label="Email on booking conflicts" checked={conflict} onChange={setConflict} />
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-br from-primary to-primary_container text-white font-black text-sm shadow-lg"
        >
          Save notifications
        </button>
      </form>

      <section className="bg-white rounded-xl p-8 shadow-ambient ring-2 ring-error/15 space-y-4">
        <h2 className="text-lg font-black text-error uppercase tracking-widest text-xs">Danger zone</h2>
        <button
          type="button"
          onClick={exportAll}
          className="w-full py-3 rounded-xl bg-surface_container_high font-bold text-primary text-sm"
        >
          Export all data (JSON)
        </button>
        <button
          type="button"
          onClick={clearOldIssues}
          className="w-full py-3 rounded-xl bg-surface_container_high font-bold text-error text-sm"
        >
          Clear resolved issues older than 90 days
        </button>
        <button
          type="button"
          onClick={requestResetToken}
          className="w-full py-3 rounded-xl bg-surface_container_high font-bold text-primary text-sm"
        >
          Generate reset confirmation token
        </button>
        <input
          type="text"
          value={confirmTok}
          onChange={(e) => setConfirmTok(e.target.value)}
          placeholder="Paste confirmation token"
          className="w-full px-4 py-3 rounded-lg bg-surface_container_highest text-xs font-mono"
        />
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="w-full py-3 rounded-xl bg-error_container text-error font-black text-sm"
        >
          Reset bookings &amp; issues…
        </button>
      </section>

      <ConfirmDialog
        open={resetOpen}
        title="Reset system data?"
        message="Generate a confirmation token below, paste it here, then type CONFIRM RESET to proceed."
        confirmLabel="Reset now"
        confirmVariant="danger"
        requireText="CONFIRM RESET"
        confirmInputValue={resetPhrase}
        onConfirmInputChange={setResetPhrase}
        onConfirm={runReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase text-primary_fixed_variant block mb-2">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-lg bg-surface_container_highest focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium"
      />
    </div>
  );
}

function NumberField({ label, suffix, value, onChange }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase text-primary_fixed_variant block mb-2">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 px-4 py-3 rounded-lg bg-surface_container_highest focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium"
        />
        <span className="text-xs font-bold text-on_surface_variant">{suffix}</span>
      </div>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer">
      <span className="text-sm font-medium text-on_surface">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-12 h-7 rounded-full accent-primary"
      />
    </label>
  );
}
