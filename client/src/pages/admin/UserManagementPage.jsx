import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { UserAvatar } from '../../components/ui/UserAvatar.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { useAdminUsers } from '../../hooks/useAdminUsers.js';

function roleChip(role) {
  const map = {
    student: 'bg-blue-50 text-blue-700',
    faculty: 'bg-purple-50 text-purple-700',
    maintenance: 'bg-amber-50 text-amber-700',
    admin: 'bg-primary text-white',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${map[role] || map.student}`}>
      {role}
    </span>
  );
}

export default function UserManagementPage() {
  const qc = useQueryClient();
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [drawerId, setDrawerId] = useState(null);
  const [confirmToggle, setConfirmToggle] = useState(null);

  const filters = useMemo(
    () => ({
      role: roleFilter || undefined,
      search: search || undefined,
      isActive: isActiveFilter === '' ? undefined : isActiveFilter,
      page,
    }),
    [roleFilter, search, isActiveFilter, page]
  );

  const { users, total, pages, isLoading } = useAdminUsers(filters);

  const detailQuery = useQuery({
    queryKey: ['admin-user-detail', drawerId],
    enabled: Boolean(drawerId),
    queryFn: async () => {
      const res = await api.get(`/api/admin/users/${drawerId}`);
      return res.data?.data;
    },
  });

  const recentQuery = useQuery({
    queryKey: ['admin-user-recent', drawerId],
    enabled: Boolean(drawerId),
    queryFn: async () => {
      const res = await api.get(`/api/admin/users/${drawerId}/recent`);
      return res.data?.data;
    },
  });

  const mutateToggle = useMutation({
    mutationFn: (id) => api.put(`/api/admin/users/${id}/toggle-status`),
    onSuccess: () => {
      toast.success('User status updated.');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-user-detail'] });
      setConfirmToggle(null);
    },
    onError: (err) =>
      toast.error(err.response?.data?.error || 'Could not update status.'),
  });

  const mutateDelete = useMutation({
    mutationFn: (id) => api.delete(`/api/admin/users/${id}`),
    onSuccess: (res) => {
      toast.success(res.data?.message || 'Removed.');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      setModal(null);
      setDrawerId(null);
    },
    onError: (err) =>
      toast.error(err.response?.data?.error || 'Cannot delete user.'),
  });

  const columns = [
    {
      key: 'user',
      label: 'User',
      render: (u) => (
        <div className="flex items-center gap-3">
          <UserAvatar user={u} />
          <div>
            <p className="font-bold text-primary">{u.name}</p>
            <p className="text-xs text-on_surface_variant">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (u) => roleChip(u.role),
    },
    {
      key: 'department',
      label: 'Department',
      render: (u) => <span className="text-on_surface_variant">{u.department || '—'}</span>,
    },
    {
      key: 'institutionalId',
      label: 'Inst. ID',
      render: (u) => <span>{u.institutionalId || '—'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (u) =>
        u.isActive ? (
          <span className="px-3 py-1 rounded-full bg-tertiary_fixed text-on_tertiary_fixed_variant text-[10px] font-black uppercase">
            Active
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full bg-surface_container_high text-on_surface_variant text-[10px] font-black uppercase">
            Inactive
          </span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (u) => (
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            title="Toggle status"
            className="p-2 rounded-lg hover:bg-surface_container_low text-primary_fixed_variant"
            onClick={() => setConfirmToggle(u)}
          >
            <span className="material-symbols-outlined text-xl">toggle_on</span>
          </button>
          <button
            type="button"
            title="Delete"
            className="p-2 rounded-lg hover:bg-error_container text-error disabled:opacity-40"
            disabled={false}
            onClick={() => setModal({ type: 'delete', user: u })}
          >
            <span className="material-symbols-outlined text-xl">delete</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">User Management</h1>
          <p className="text-on_surface_variant font-medium text-lg">
            Manage institutional accounts
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ type: 'create' })}
          className="bg-gradient-to-br from-primary to-primary_container text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/15 hover:opacity-95 active:scale-[0.98] transition-all"
        >
          Add User
        </button>
      </header>

      <div className="sticky top-[72px] z-30 bg-[#f2f4f7]/95 backdrop-blur-md rounded-xl px-4 py-4 shadow-sm space-y-4">
        <input
          type="search"
          placeholder="Search name or email…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full max-w-md px-4 py-3 rounded-lg bg-surface_container_highest focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium placeholder:text-outline_variant"
        />
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary_fixed_variant">
            Role
          </span>
          {['', 'student', 'faculty', 'maintenance', 'admin'].map((r) => (
            <button
              key={r || 'all'}
              type="button"
              onClick={() => {
                setRoleFilter(r);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold capitalize ${
                roleFilter === r
                  ? 'bg-primary text-white'
                  : 'bg-white text-primary_fixed_variant hover:bg-surface_container_high'
              }`}
            >
              {r ? r : 'All'}
            </button>
          ))}
          <span className="mx-2 text-outline_variant text-xs font-bold uppercase">Status</span>
          {[
            ['', 'All'],
            ['true', 'Active'],
            ['false', 'Inactive'],
          ].map(([v, lbl]) => (
            <button
              key={lbl}
              type="button"
              onClick={() => {
                setIsActiveFilter(v);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold ${
                isActiveFilter === v ? 'bg-primary_container text-white' : 'bg-white text-on_surface_variant'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <p className="text-xs font-bold text-primary_fixed_variant uppercase tracking-widest">
          Showing {users.length} of {total} users
        </p>
      </div>

      <DataTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        onRowClick={(row) => setDrawerId(row._id)}
      />

      <div className="flex justify-center gap-4 items-center pt-6">
        <button
          type="button"
          disabled={page <= 1}
          className="px-4 py-2 rounded-lg bg-white font-bold text-primary shadow-sm disabled:opacity-40"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Previous
        </button>
        <span className="text-sm font-bold text-on_surface_variant">
          Page {page} / {pages || 1}
        </span>
        <button
          type="button"
          disabled={page >= pages}
          className="px-4 py-2 rounded-lg bg-white font-bold text-primary shadow-sm disabled:opacity-40"
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>

      {/* Drawer */}
      {drawerId && (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[#022448]/30 backdrop-blur-[2px]">
          <div className="w-full max-w-[400px] h-full bg-white shadow-ambient overflow-y-auto animate-in slide-in-from-right duration-200">
            <div className="p-6 flex justify-between items-start gap-4">
              <div className="flex gap-4">
                <UserAvatar user={detailQuery.data} sizeClass="w-20 h-20 text-3xl rounded-2xl" />
                <div>
                  <h2 className="text-xl font-bold text-primary">{detailQuery.data?.name}</h2>
                  <p className="text-sm text-on_surface_variant">{detailQuery.data?.email}</p>
                  <div className="mt-2">{detailQuery.data && roleChip(detailQuery.data.role)}</div>
                </div>
              </div>
              <button
                type="button"
                className="p-2 rounded-lg hover:bg-surface_container_low"
                onClick={() => setDrawerId(null)}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="px-6 pb-6 space-y-6">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-surface_container_low rounded-xl p-4 text-center">
                  <p className="text-2xl font-black text-primary">{detailQuery.data?.bookingCount ?? '—'}</p>
                  <p className="text-[10px] font-bold uppercase text-primary_fixed_variant">Bookings</p>
                </div>
                <div className="bg-surface_container_low rounded-xl p-4 text-center">
                  <p className="text-2xl font-black text-primary">{detailQuery.data?.issueCount ?? '—'}</p>
                  <p className="text-[10px] font-bold uppercase text-primary_fixed_variant">Issues</p>
                </div>
                <div className="bg-surface_container_low rounded-xl p-4 text-center">
                  <p className="text-[10px] font-bold text-on_surface_variant leading-tight mt-2">
                    Member since
                  </p>
                  <p className="text-xs font-bold text-primary mt-1">
                    {detailQuery.data?.createdAt
                      ? new Date(detailQuery.data.createdAt).toLocaleDateString()
                      : '—'}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant mb-2">
                  Recent bookings
                </p>
                <ul className="space-y-3">
                  {(recentQuery.data?.bookings || []).map((b) => (
                    <li key={b._id} className="bg-surface_container_low rounded-lg p-3 text-sm font-medium">
                      {b.resource?.name} · {b.date ? new Date(b.date).toLocaleDateString() : ''}
                    </li>
                  ))}
                  {!recentQuery.data?.bookings?.length && (
                    <li className="text-on_surface_variant text-sm">None yet.</li>
                  )}
                </ul>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant mb-2">
                  Recent issues
                </p>
                <ul className="space-y-3">
                  {(recentQuery.data?.issues || []).map((i) => (
                    <li key={i._id} className="bg-surface_container_low rounded-lg p-3 text-sm font-medium">
                      {i.title}
                    </li>
                  ))}
                  {!recentQuery.data?.issues?.length && (
                    <li className="text-on_surface_variant text-sm">None yet.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmToggle)}
        title="Toggle user status?"
        message={`This may cancel upcoming bookings if you deactivate ${confirmToggle?.name}.`}
        confirmLabel="Continue"
        confirmVariant="warning"
        onConfirm={() => mutateToggle.mutate(confirmToggle._id)}
        onCancel={() => setConfirmToggle(null)}
      />

      <ConfirmDialog
        open={modal?.type === 'delete'}
        title="Remove user?"
        message="Hard delete only works when there are no related bookings/issues; otherwise the account will be deactivated."
        confirmLabel="Remove"
        confirmVariant="danger"
        onConfirm={() => mutateDelete.mutate(modal.user._id)}
        onCancel={() => setModal(null)}
      />

      <AddUserModal open={modal?.type === 'create'} onClose={() => setModal(null)} />
    </div>
  );
}

function AddUserModal({ open, onClose }) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [department, setDepartment] = useState('');
  const [institutionalId, setInstitutionalId] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/api/admin/users', {
        name,
        email,
        password,
        role,
        department,
        institutionalId,
      });
      toast.success('User created.');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      onClose();
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create user.');
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#022448]/40 backdrop-blur-sm">
      <form
        onSubmit={submit}
        className="bg-white rounded-xl max-w-lg w-full p-8 shadow-ambient space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-xl font-bold text-primary">Add user</h2>
        <Field label="Full name" value={name} onChange={setName} required />
        <Field label="Email" type="email" value={email} onChange={setEmail} required />
        <Field label="Password" type="password" value={password} onChange={setPassword} required minLength={8} />
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-2">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-surface_container_highest focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium"
          >
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="maintenance">Maintenance</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <Field label="Department" value={department} onChange={setDepartment} />
        <Field label="Institutional ID" value={institutionalId} onChange={setInstitutionalId} />
        <div className="flex gap-3 justify-end pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg font-bold text-sm text-primary_fixed_variant"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-lg font-bold text-sm bg-gradient-to-br from-primary to-primary_container text-white disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save user'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', ...rest }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block mb-2">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-lg bg-surface_container_highest focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium"
        {...rest}
      />
    </div>
  );
}
