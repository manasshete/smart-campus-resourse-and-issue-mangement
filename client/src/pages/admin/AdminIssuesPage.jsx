import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { ExportButton } from '../../components/ui/ExportButton.jsx';
import { UserAvatar } from '../../components/ui/UserAvatar.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { StatusTimeline } from '../../components/ui/StatusTimeline.jsx';
import { useAdminIssues } from '../../hooks/useAdminIssues.js';

const PRI_COLORS = {
  low: 'bg-emerald-100 text-emerald-900',
  medium: 'bg-amber-100 text-amber-900',
  high: 'bg-orange-100 text-orange-900',
  critical: 'bg-red-100 text-red-900',
};

export default function AdminIssuesPage() {
  const qc = useQueryClient();
  const [view, setView] = useState('kanban');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState(null);
  const [assignee, setAssignee] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('');

  const filters = useMemo(
    () => ({
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
      page,
      limit: 50,
    }),
    [statusFilter, priorityFilter, page]
  );

  const { issues, isLoading, refetch } = useAdminIssues(filters);

  const staffQ = useQuery({
    queryKey: ['maintenance-staff'],
    queryFn: async () => {
      const res = await api.get('/api/users', { params: { role: 'maintenance', limit: 100 } });
      return res.data?.data || [];
    },
  });

  const detailQ = useQuery({
    queryKey: ['issue-detail', detailId],
    enabled: Boolean(detailId),
    queryFn: async () => {
      const res = await api.get(`/api/issues/${detailId}`);
      return res.data?.data;
    },
  });

  const selectedIssue = detailQ.data?.issue;

  const assignMut = useMutation({
    mutationFn: () =>
      api.put(`/api/admin/issues/${detailId}/assign`, { assignedTo: assignee }),
    onSuccess: () => {
      toast.success('Issue assigned.');
      refetch();
      qc.invalidateQueries({ queryKey: ['issue-detail', detailId] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Assign failed'),
  });

  const statusMut = useMutation({
    mutationFn: ({ status, notes }) =>
      api.put(`/api/admin/issues/${detailId}/status`, {
        status,
        notes: notes ?? '',
      }),
    onSuccess: () => {
      toast.success('Status updated.');
      setStatusNotes('');
      refetch();
      qc.invalidateQueries({ queryKey: ['issue-detail', detailId] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Update failed'),
  });

  const resolveMut = useMutation({
    mutationFn: (notes) =>
      api.put(`/api/admin/issues/${detailId}/status`, {
        status: 'resolved',
        notes: notes || '',
      }),
    onSuccess: () => {
      toast.success('Issue marked resolved.');
      refetch();
      qc.invalidateQueries({ queryKey: ['issue-detail', detailId] });
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Update failed'),
  });

  const deleteMut = useMutation({
    mutationFn: (id) => api.delete(`/api/admin/issues/${id}`),
    onSuccess: () => {
      toast.success('Issue deleted.');
      setDetailId(null);
      refetch();
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Delete failed'),
  });

  const columns = [
    {
      key: 'p',
      label: 'Priority',
      render: (i) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${PRI_COLORS[i.priority]}`}>
          {i.priority}
        </span>
      ),
    },
    {
      key: 'title',
      label: 'Title',
      render: (i) => <span className="font-bold text-primary">{i.title}</span>,
    },
    {
      key: 'resource',
      label: 'Resource',
      render: (i) => (
        <span className="text-sm text-on_surface_variant">
          {i.resource?.name} · {i.resource?.building}
        </span>
      ),
    },
    {
      key: 'rep',
      label: 'Reporter',
      render: (i) => (
        <div className="flex items-center gap-2">
          <UserAvatar user={i.reportedBy} sizeClass="w-8 h-8 text-xs" />
          <span className="text-xs font-medium">{i.reportedBy?.name}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (i) => (
        <span className="px-3 py-1 rounded-full bg-surface_container_high text-[10px] font-black uppercase">
          {i.status}
        </span>
      ),
    },
  ];

  const kanbanCols = [
    { key: 'reported', label: 'Reported' },
    { key: 'assigned', label: 'Assigned' },
    { key: 'in_progress', label: 'In progress' },
    { key: 'resolved', label: 'Resolved' },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">Issue Management</h1>
          <p className="text-on_surface_variant font-medium">Assign, triage, and resolve campus issues.</p>
        </div>
        <div className="flex gap-3 items-center">
          <ExportButton endpoint="/api/admin/issues/export" filename="scrims-issues.csv" filters={{}} />
          <div className="flex rounded-xl bg-surface_container_low p-1">
            <button
              type="button"
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase ${
                view === 'kanban' ? 'bg-white shadow-sm text-primary' : 'text-on_surface_variant'
              }`}
              onClick={() => setView('kanban')}
            >
              Kanban
            </button>
            <button
              type="button"
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase ${
                view === 'list' ? 'bg-white shadow-sm text-primary' : 'text-on_surface_variant'
              }`}
              onClick={() => setView('list')}
            >
              List
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 items-center bg-[#f2f4f7] rounded-xl p-4">
        <span className="text-[10px] font-bold uppercase text-primary_fixed_variant">Status</span>
        {['', 'reported', 'assigned', 'in_progress', 'resolved', 'closed'].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-2 rounded-full text-xs font-bold ${
              statusFilter === s ? 'bg-primary text-white' : 'bg-white text-primary_fixed_variant'
            }`}
          >
            {s ? s.replace('_', ' ') : 'All'}
          </button>
        ))}
        <span className="text-[10px] font-bold uppercase text-primary_fixed_variant ml-4">Priority</span>
        {['', 'low', 'medium', 'high', 'critical'].map((p) => (
          <button
            key={p || 'pall'}
            type="button"
            onClick={() => setPriorityFilter(p)}
            className={`px-3 py-2 rounded-full text-xs font-bold capitalize ${
              priorityFilter === p ? 'bg-primary_container text-white' : 'bg-white text-on_surface_variant'
            }`}
          >
            {p || 'All'}
          </button>
        ))}
      </div>

      {view === 'list' ? (
        <DataTable columns={columns} data={issues} isLoading={isLoading} onRowClick={(r) => setDetailId(r._id)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {kanbanCols.map((col) => (
            <div
              key={col.key}
              className={`rounded-xl bg-surface_container_low p-3 min-h-[240px] border-l-4 ${
                col.key === 'reported'
                  ? 'border-blue-400'
                  : col.key === 'assigned'
                    ? 'border-amber-400'
                    : col.key === 'in_progress'
                      ? 'border-orange-400'
                      : 'border-emerald-500'
              }`}
            >
              <div className="flex justify-between items-center mb-4 px-1">
                <span className="text-xs font-black uppercase text-primary">{col.label}</span>
                <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded-full">
                  {issues.filter((i) => i.status === col.key).length}
                </span>
              </div>
              <div className="space-y-3">
                {issues
                  .filter((i) => i.status === col.key)
                  .map((i) => (
                    <button
                      key={i._id}
                      type="button"
                      onClick={() => setDetailId(i._id)}
                      className="w-full text-left bg-white rounded-xl p-4 shadow-ambient hover:shadow-lg transition-shadow"
                    >
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${PRI_COLORS[i.priority]}`}>
                          {i.priority}
                        </span>
                        <span className="text-[10px] text-outline_variant font-medium">
                          {new Date(i.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="font-bold text-primary text-sm mb-2">{i.title}</p>
                      <p className="text-[11px] text-on_surface_variant">{i.resource?.name}</p>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {detailId && selectedIssue && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#022448]/35 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-xl max-w-[600px] w-full max-h-[90vh] overflow-y-auto p-8 shadow-ambient relative">
            <button
              type="button"
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-surface_container_low"
              onClick={() => setDetailId(null)}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <h2 className="text-2xl font-bold text-primary pr-12">{selectedIssue.title}</h2>
            <div className="flex flex-wrap gap-2 mt-4 mb-6">
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${PRI_COLORS[selectedIssue.priority]}`}>
                {selectedIssue.priority}
              </span>
              <span className="px-3 py-1 rounded-full bg-surface_container_high text-[10px] font-black uppercase">
                {selectedIssue.status}
              </span>
            </div>

            <div className="bg-surface_container_low rounded-xl p-4 mb-6">
              <p className="text-xs font-bold uppercase text-primary_fixed_variant mb-2">Resource</p>
              <p className="font-bold text-primary">{selectedIssue.resource?.name}</p>
              <p className="text-sm text-on_surface_variant">{selectedIssue.resource?.building}</p>
            </div>

            <p className="text-sm text-on_surface leading-relaxed mb-6">{selectedIssue.description}</p>

            <div className="space-y-4 mb-8">
              <p className="text-xs font-bold uppercase text-primary_fixed_variant">Assign to staff</p>
              <div className="flex flex-wrap gap-2">
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="flex-1 min-w-[200px] px-4 py-3 rounded-lg bg-surface_container_highest focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium"
                >
                  <option value="">Select maintenance user…</option>
                  {(staffQ.data || []).map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!assignee}
                  onClick={() => assignMut.mutate()}
                  className="px-5 py-3 rounded-lg bg-gradient-to-br from-primary to-primary_container text-white font-bold text-sm disabled:opacity-40"
                >
                  Save assignment
                </button>
              </div>

              <p className="text-xs font-bold uppercase text-primary_fixed_variant">Update status</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="px-4 py-3 rounded-lg bg-surface_container_highest text-sm font-medium"
                >
                  <option value="">Choose status…</option>
                  <option value="reported">Reported</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
                <input
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  placeholder="Notes"
                  className="flex-1 px-4 py-3 rounded-lg bg-surface_container_highest text-sm font-medium"
                />
                <button
                  type="button"
                  disabled={!nextStatus}
                  onClick={() =>
                    statusMut.mutate({ status: nextStatus, notes: statusNotes })
                  }
                  className="px-5 py-3 rounded-lg bg-primary_fixed_variant text-white font-bold text-sm disabled:opacity-40"
                >
                  Update
                </button>
              </div>
            </div>

            <div className="mb-8">
              <p className="text-xs font-bold uppercase text-primary_fixed_variant mb-4">Maintenance timeline</p>
              <StatusTimeline logs={detailQ.data?.logs || []} />
            </div>

            <div className="flex flex-wrap gap-3 justify-between pt-6">
              <button
                type="button"
                className="text-sm font-bold text-error hover:underline"
                onClick={() => deleteMut.mutate(detailId)}
              >
                Delete issue
              </button>
              <button
                type="button"
                className="px-5 py-2.5 rounded-lg bg-tertiary_fixed text-on_tertiary_fixed_variant font-bold text-sm"
                onClick={() => resolveMut.mutate(statusNotes)}
              >
                Mark resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
