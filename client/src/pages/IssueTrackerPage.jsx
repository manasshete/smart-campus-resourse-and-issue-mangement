import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { timeAgo } from '../utils/format.js';

const COLS = [
  { key: 'reported', title: 'Reported', accent: 'bg-primary_fixed_variant' },
  { key: 'assigned', title: 'Assigned', accent: 'bg-secondary' },
  { key: 'in_progress', title: 'In Progress', accent: 'bg-primary' },
  { key: 'resolved', title: 'Resolved', accent: 'bg-on_tertiary_fixed_variant' },
];

export default function IssueTrackerPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [filters, setFilters] = useState({
    priority: '',
    category: '',
    resource: '',
    search: '',
  });
  const [detail, setDetail] = useState(null);

  const iq = useQuery({
    queryKey: ['issues-kanban', filters],
    queryFn: async () =>
      (
        await api.get('/api/issues', {
          params: {
            limit: 200,
            priority: filters.priority || undefined,
            category: filters.category || undefined,
            resource: filters.resource || undefined,
          },
        })
      ).data?.data || [],
  });

  const rq = useQuery({
    queryKey: ['resources-all'],
    queryFn: async () => (await api.get('/api/resources', { params: { limit: 200 } })).data?.data || [],
  });

  const sq = useQuery({
    queryKey: ['maint-staff'],
    queryFn: async () => (await api.get('/api/maintenance/staff')).data?.data || [],
    enabled: user?.role === 'admin',
  });

  const issues = useMemo(() => {
    const raw = iq.data || [];
    const term = filters.search.trim().toLowerCase();
    return term
      ? raw.filter(
          (i) =>
            i.title.toLowerCase().includes(term) ||
            i.resource?.name?.toLowerCase().includes(term)
        )
      : raw;
  }, [iq.data, filters.search]);

  const buckets = useMemo(() => {
    const b = { reported: [], assigned: [], in_progress: [], resolved: [], closed: [] };
    for (const issue of issues) {
      const s = issue.status;
      if (s === 'closed') b.resolved.push(issue);
      else if (b[s]) b[s].push(issue);
    }
    return b;
  }, [issues]);

  const assignMut = useMutation({
    mutationFn: ({ id, assignedTo }) => api.put(`/api/issues/${id}/assign`, { assignedTo }),
    onSuccess: () => {
      toast.success('Assigned');
      qc.invalidateQueries({ queryKey: ['issues-kanban'] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const resolveMut = useMutation({
    mutationFn: ({ id, resolutionNotes }) => api.put(`/api/issues/${id}/resolve`, { resolutionNotes }),
    onSuccess: () => {
      toast.success('Resolved');
      qc.invalidateQueries({ queryKey: ['issues-kanban'] });
      setDetail(null);
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Failed'),
  });

  async function exportCsv() {
    try {
      const res = await api.get('/api/issues', {
        params: { format: 'csv', limit: 5000, page: 1 },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'issues.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Export started');
    } catch {
      toast.error('Export failed');
    }
  }

  return (
    <div className="max-w-[1600px] mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-primary leading-none">Issue Tracker</h1>
          <p className="text-primary_fixed_variant mt-3 text-lg max-w-2xl leading-relaxed font-normal">
            Centralized management of institutional resource failures and maintenance workflows.
          </p>
        </div>
        <button
          type="button"
          className="bg-gradient-to-br from-primary to-primary_container text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/10 hover:scale-[1.02] transition-transform"
          onClick={() => toast('Create maintenance tasks from Report Issue.', { icon: 'ℹ️' })}
        >
          <span className="material-symbols-outlined">add_circle</span>
          New Maintenance Task
        </button>
      </header>

      <section className="mb-8 bg-surface_container_low p-4 rounded-2xl flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-semibold text-primary">
          <span className="material-symbols-outlined text-lg">tune</span>
          <span>Filters:</span>
        </div>
        <select
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          className="appearance-none bg-surface_container_highest border-none text-sm font-medium rounded-xl py-2 pl-4 pr-10 focus:ring-2 focus:ring-primary/20"
        >
          <option value="">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="appearance-none bg-surface_container_highest border-none text-sm font-medium rounded-xl py-2 pl-4 pr-10 focus:ring-2 focus:ring-primary/20"
        >
          <option value="">All Categories</option>
          <option value="electrical">Electrical</option>
          <option value="plumbing">Plumbing</option>
          <option value="hvac">HVAC</option>
          <option value="it_equipment">IT Equipment</option>
          <option value="furniture">Furniture</option>
          <option value="structural">Structural</option>
          <option value="other">Other</option>
        </select>
        <select
          value={filters.resource}
          onChange={(e) => setFilters({ ...filters, resource: e.target.value })}
          className="appearance-none bg-surface_container_highest border-none text-sm font-medium rounded-xl py-2 pl-4 pr-10 focus:ring-2 focus:ring-primary/20 max-w-[240px]"
        >
          <option value="">All Resources</option>
          {(rq.data || []).map((r) => (
            <option key={r._id} value={r._id}>
              {r.name}
            </option>
          ))}
        </select>
        <input
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Search…"
          className="flex-1 min-w-[200px] bg-white border-none rounded-xl py-2 px-4 focus:ring-2 focus:ring-primary/20 text-sm"
        />
        {user?.role === 'admin' && (
          <button
            type="button"
            onClick={exportCsv}
            className="ml-auto px-4 py-2 rounded-xl bg-white font-bold text-primary shadow-sm"
          >
            Export CSV
          </button>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
        {COLS.map((col) => (
          <div key={col.key} className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-2 mb-2">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${col.accent}`} />
                <h3 className="font-bold text-primary uppercase tracking-widest text-xs">{col.title}</h3>
                <span className="bg-surface_container_high text-primary px-2 py-0.5 rounded-full text-[10px] font-black">
                  {String((buckets[col.key] || []).length).padStart(2, '0')}
                </span>
              </div>
            </div>

            {(buckets[col.key] || []).map((issue) => (
              <button
                key={issue._id}
                type="button"
                onClick={() => setDetail(issue)}
                className="relative text-left bg-white rounded-2xl p-5 shadow-[0_8px_30px_rgb(0,28,59,0.04)] hover:-translate-y-1 transition-transform"
              >
                <div className="absolute top-4 right-4 text-[10px] font-bold text-on_surface_variant tracking-tighter opacity-50 uppercase">
                  #{String(issue._id).slice(-4)}
                </div>
                <div className="mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      issue.priority === 'critical' || issue.priority === 'high'
                        ? 'bg-error_container text-error'
                        : 'bg-secondary_container text-on_secondary_container'
                    }`}
                  >
                    {issue.priority}
                  </span>
                </div>
                <h4 className="font-bold text-primary mb-1 leading-tight">{issue.title}</h4>
                <p className="text-xs text-primary_fixed_variant mb-4">
                  {issue.resource?.name} {issue.resource?.building ? `• ${issue.resource.building}` : ''}
                </p>
                <div className="flex items-center justify-between pt-4 bg-surface_container_low/60 rounded-lg px-3 py-3">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-on_surface_variant text-sm">schedule</span>
                    <span className="text-[10px] font-bold text-on_surface_variant">{timeAgo(issue.createdAt)}</span>
                  </div>
                  {issue.assignedTo?.name && (
                    <span className="text-[10px] font-bold text-primary">{issue.assignedTo.name}</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        ))}
      </div>

      {detail && (
        <IssueModal
          issue={detail}
          staff={sq.data || []}
          onClose={() => setDetail(null)}
          canAdmin={user?.role === 'admin'}
          canResolve={user?.role === 'admin' || user?.role === 'maintenance'}
          onAssign={(assignedTo) => assignMut.mutate({ id: detail._id, assignedTo })}
          onResolve={(resolutionNotes) => resolveMut.mutate({ id: detail._id, resolutionNotes })}
        />
      )}
    </div>
  );
}

function IssueModal({ issue, staff, onClose, canAdmin, canResolve, onAssign, onResolve }) {
  const [assignedTo, setAssignedTo] = useState(issue.assignedTo?._id || '');
  const [notes, setNotes] = useState('');

  return (
    <div className="fixed inset-0 z-[120] bg-on_surface/40 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-white max-w-2xl w-full rounded-2xl shadow-ambient overflow-hidden">
        <div className="p-8 space-y-4">
          <div className="flex justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-primary">{issue.title}</h3>
              <p className="text-sm text-on_surface_variant mt-2 whitespace-pre-wrap">{issue.description}</p>
            </div>
            <button type="button" className="p-2 rounded-full hover:bg-surface_container_low" onClick={onClose}>
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {canAdmin && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant">Assign</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full bg-surface_container_highest rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select staff…</option>
                {staff.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="w-full py-3 rounded-xl bg-primary text-white font-bold"
                onClick={() => assignedTo && onAssign(assignedTo)}
              >
                Assign
              </button>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant">
              Resolution notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full bg-surface_container_highest rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {canResolve && (
            <button
              type="button"
              className="w-full py-4 rounded-xl bg-gradient-to-br from-primary to-primary_container text-white font-bold"
              onClick={() => onResolve(notes)}
            >
              Mark Resolved
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
