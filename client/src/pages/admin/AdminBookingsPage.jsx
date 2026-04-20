import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { ExportButton } from '../../components/ui/ExportButton.jsx';
import { UserAvatar } from '../../components/ui/UserAvatar.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { useAdminBookings } from '../../hooks/useAdminBookings.js';

function bookingStatusChip(status) {
  const s = status || '';
  if (s === 'confirmed')
    return 'bg-tertiary_fixed text-on_tertiary_fixed_variant';
  if (s === 'pending') return 'bg-amber-100 text-amber-900';
  if (s === 'cancelled') return 'bg-error_container text-error';
  if (s === 'completed') return 'bg-secondary_container text-on_secondary_container';
  return 'bg-surface_container_high text-on_surface_variant';
}

export default function AdminBookingsPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [cancelId, setCancelId] = useState(null);

  const filters = useMemo(
    () => ({
      status: statusFilter || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      page,
      limit: 15,
    }),
    [statusFilter, dateFrom, dateTo, page]
  );

  const { bookings, total, pages, isLoading } = useAdminBookings(filters);

  const overview = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todayCount = bookings.filter(
      (b) => new Date(b.date).toISOString().slice(0, 10) === today
    ).length;
    const cancelled = bookings.filter((b) => b.status === 'cancelled').length;
    const rate = bookings.length ? Math.round((cancelled / bookings.length) * 100) : 0;
    const avgDur =
      bookings.length > 0
        ? Math.round(
            bookings.reduce((a, b) => a + (b.duration || 0), 0) / bookings.length
          )
        : 0;
    return { todayCount, cancelledRate: rate, avgDur };
  }, [bookings]);

  const cancelMut = useMutation({
    mutationFn: (id) =>
      api.put(`/api/admin/bookings/${id}`, { status: 'cancelled', notes: 'Cancelled by admin' }),
    onSuccess: () => {
      toast.success('Booking cancelled.');
      qc.invalidateQueries({ queryKey: ['admin-bookings'] });
      setCancelId(null);
    },
    onError: (err) =>
      toast.error(err.response?.data?.error || 'Could not cancel booking.'),
  });

  const columns = [
    {
      key: 'resource',
      label: 'Resource',
      render: (b) => (
        <div>
          <p className="font-bold text-primary">{b.resource?.name}</p>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface_container_high uppercase font-bold">
            {b.resource?.type}
          </span>
        </div>
      ),
    },
    {
      key: 'who',
      label: 'Booked by',
      render: (b) => (
        <div className="flex items-center gap-2">
          <UserAvatar user={b.bookedBy} />
          <div className="text-xs">
            <p className="font-bold">{b.bookedBy?.name}</p>
            <p className="text-on_surface_variant capitalize">{b.bookedBy?.role}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'when',
      label: 'Slot',
      render: (b) => (
        <div className="text-sm font-medium">
          <p>{b.date ? new Date(b.date).toLocaleDateString() : ''}</p>
          <p className="text-on_surface_variant">
            {b.startTime} — {b.endTime}
          </p>
        </div>
      ),
    },
    {
      key: 'dur',
      label: 'Duration (min)',
      render: (b) => <span>{b.duration ?? '—'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (b) => (
        <span
          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${bookingStatusChip(b.status)}`}
        >
          {b.status}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (b) =>
        ['pending', 'confirmed'].includes(b.status) ? (
          <button
            type="button"
            className="text-xs font-bold text-error hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              setCancelId(b._id);
            }}
          >
            Cancel
          </button>
        ) : (
          <span className="text-outline_variant text-xs">—</span>
        ),
    },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">All Bookings</h1>
          <p className="text-on_surface_variant font-medium text-lg">
            Monitor and manage reservations across campus.
          </p>
        </div>
        <ExportButton
          endpoint="/api/admin/bookings/export"
          filename="scrims-bookings.csv"
          filters={{
            status: filters.status,
            dateFrom: filters.dateFrom,
            dateTo: filters.dateTo,
          }}
        />
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat label="Today (page)" value={overview.todayCount} />
        <MiniStat label="Avg duration (min)" value={overview.avgDur} />
        <MiniStat label="Cancelled rate %" value={`${overview.cancelledRate}%`} />
        <MiniStat label="Total (filtered)" value={total} />
      </div>

      <div className="flex flex-wrap gap-3 items-center bg-[#f2f4f7] rounded-xl p-4">
        <span className="text-[10px] font-bold uppercase text-primary_fixed_variant">Status</span>
        {['', 'pending', 'confirmed', 'cancelled', 'completed'].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => {
              setStatusFilter(s);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold capitalize ${
              statusFilter === s ? 'bg-primary text-white' : 'bg-white text-primary_fixed_variant'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2 rounded-lg bg-white text-sm font-medium"
        />
        <span className="text-on_surface_variant font-bold">→</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2 rounded-lg bg-white text-sm font-medium"
        />
      </div>

      <DataTable columns={columns} data={bookings} isLoading={isLoading} />

      <div className="flex justify-center gap-4 items-center">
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

      <ConfirmDialog
        open={Boolean(cancelId)}
        title="Cancel booking?"
        message="The user will be notified."
        confirmVariant="danger"
        confirmLabel="Cancel booking"
        onConfirm={() => cancelMut.mutate(cancelId)}
        onCancel={() => setCancelId(null)}
      />
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-ambient">
      <p className="text-[10px] font-bold uppercase tracking-widest text-primary_fixed_variant mb-2">
        {label}
      </p>
      <p className="text-3xl font-black text-primary">{value}</p>
    </div>
  );
}
