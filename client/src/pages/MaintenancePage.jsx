import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../api/client.js';
import { timeAgo } from '../utils/format.js';

export default function MaintenancePage() {
  const qc = useQueryClient();

  const dq = useQuery({
    queryKey: ['maint-dash'],
    queryFn: async () => (await api.get('/api/maintenance/dashboard')).data?.data,
  });

  const iq = useQuery({
    queryKey: ['issues-kanban'],
    queryFn: async () =>
      (
        await api.get('/api/issues', {
          params: { limit: 200 },
        })
      ).data?.data || [],
  });

  const stats = dq.data || {};

  const tasks = (iq.data || [])
    .filter((i) => i.status !== 'resolved' && i.status !== 'closed')
    .slice()
    .sort((a, b) => {
      const pri = { critical: 4, high: 3, medium: 2, low: 1 };
      return (pri[b.priority] || 0) - (pri[a.priority] || 0);
    });

  const resolveMut = useMutation({
    mutationFn: ({ id, resolutionNotes }) =>
      api.put(`/api/issues/${id}/resolve`, { resolutionNotes }),
    onSuccess: () => {
      toast.success('Marked resolved');
      qc.invalidateQueries({ queryKey: ['issues-kanban'] });
      qc.invalidateQueries({ queryKey: ['maint-dash'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const progressMut = useMutation({
    mutationFn: ({ id }) => api.put(`/api/issues/${id}`, { status: 'in_progress' }),
    onSuccess: () => {
      toast.success('Started');
      qc.invalidateQueries({ queryKey: ['issues-kanban'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Failed'),
  });

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <header>
        <h1 className="text-4xl font-bold text-primary mb-2">Maintenance</h1>
        <p className="text-on_surface_variant text-lg">Your operational workspace for campus repairs.</p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <Stat label="Assigned to Me" value={stats.assignedToMe} icon="assignment" tone="neutral" />
        <Stat label="In Progress" value={stats.inProgress} icon="sync" tone="live" />
        <Stat label="Resolved Today" value={stats.resolvedToday} icon="task_alt" tone="weekly" />
        <Stat label="Avg Resolution (min)" value={stats.avgResolutionMinutes} icon="schedule" tone="neutral" />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-primary">My Tasks</h2>
          <span className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant">
            Sorted by severity
          </span>
        </div>

        <div className="space-y-4">
          {tasks.map((issue) => (
            <div key={issue._id} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-error_container text-error">
                      {issue.priority}
                    </span>
                    <span className="text-xs text-on_surface_variant">{timeAgo(issue.updatedAt || issue.createdAt)}</span>
                  </div>
                  <h3 className="text-lg font-bold text-primary">{issue.title}</h3>
                  <p className="text-sm text-on_surface_variant">{issue.resource?.name}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {issue.status !== 'in_progress' && (
                    <button
                      type="button"
                      onClick={() => progressMut.mutate({ id: issue._id })}
                      className="px-4 py-2 rounded-lg bg-surface_container_high font-bold text-sm hover:bg-primary hover:text-white transition-colors"
                    >
                      Start Working
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const resolutionNotes = window.prompt('Resolution notes?') || '';
                      resolveMut.mutate({ id: issue._id, resolutionNotes });
                    }}
                    className="px-4 py-2 rounded-lg bg-gradient-to-br from-primary to-primary_container text-white font-bold text-sm"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>

              <div className="bg-surface_container_low rounded-xl p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant mb-2">
                  Quick log (use Issue Tracker for full timeline)
                </p>
                <p className="text-sm text-on_surface_variant">
                  Track detailed maintenance history from the Issue Tracker detail view.
                </p>
              </div>
            </div>
          ))}

          {!tasks.length && (
            <div className="bg-white rounded-xl p-10 text-center text-on_surface_variant">You’re all caught up.</div>
          )}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, icon, tone }) {
  const toneCls =
    tone === 'live'
      ? 'bg-secondary_container text-on_secondary_container'
      : tone === 'weekly'
        ? 'bg-tertiary_fixed text-on_tertiary_fixed_variant'
        : 'bg-surface_container_high text-primary';
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="p-3 rounded-lg bg-surface_container_low">
          <span className="material-symbols-outlined text-primary">{icon}</span>
        </div>
        <span className={`text-[10px] font-black px-2 py-1 rounded ${toneCls}`}>LIVE</span>
      </div>
      <div className="text-3xl font-black text-primary">{value ?? 0}</div>
      <div className="text-sm font-medium text-on_surface_variant">{label}</div>
    </div>
  );
}
