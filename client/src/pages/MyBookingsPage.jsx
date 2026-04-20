import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../api/client.js';
import { formatDate } from '../utils/format.js';
import { formatDurationMinutes } from '../utils/format.js';
import { cn } from '../utils/cn.js';
import { isBefore, startOfDay } from 'date-fns';

async function myBookings() {
  const res = await api.get('/api/bookings/my', { params: { limit: 200, page: 1 } });
  return res.data?.data || [];
}

export default function MyBookingsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('upcoming');
  const [cancelId, setCancelId] = useState(null);

  const q = useQuery({ queryKey: ['my-bookings'], queryFn: myBookings });

  const items = useMemo(() => {
    const all = q.data || [];
    return all.map((b) => ({ ...b, _d: new Date(b.date) }));
  }, [q.data]);

  const groups = useMemo(() => {
    const today = startOfDay(new Date());
    const upcoming = items.filter((b) => {
      if (b.status === 'cancelled') return false;
      const day = startOfDay(b._d);
      return !isBefore(day, today);
    });
    const past = items.filter((b) => {
      if (b.status === 'cancelled') return false;
      const day = startOfDay(b._d);
      return isBefore(day, today);
    });
    const cancelled = items.filter((b) => b.status === 'cancelled');
    return { upcoming, past, cancelled };
  }, [items]);

  const list = groups[tab] || [];

  const cancelMut = useMutation({
    mutationFn: (id) => api.delete(`/api/bookings/${id}`),
    onSuccess: () => {
      toast.success('Booking cancelled');
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
      setCancelId(null);
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Failed'),
  });

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-4xl font-bold text-primary mb-2">My Bookings</h1>
      <p className="text-on_surface_variant mb-8">View and manage your campus reservations.</p>

      <div className="flex flex-wrap gap-2 mb-8">
        {['upcoming', 'past', 'cancelled'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-bold transition-all',
              tab === t
                ? 'bg-primary text-white'
                : 'bg-surface_container_high text-on_surface_variant hover:bg-surface_container_highest'
            )}
          >
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {list.length === 0 && (
          <div className="bg-white rounded-xl p-12 text-center text-on_surface_variant">
            <div className="text-5xl mb-4 opacity-30">event_available</div>
            <p className="font-bold text-primary mb-1">Nothing here yet</p>
            <p className="text-sm">Book a resource to see it in this list.</p>
          </div>
        )}

        {list.map((b) => (
          <div key={b._id} className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-bold text-primary">{b.resource?.name}</h3>
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-surface_container_high text-on_surface_variant uppercase">
                    {b.resource?.type?.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-sm text-on_surface_variant mt-1">
                  {formatDate(b.date)} · {b.startTime} – {b.endTime} · {formatDurationMinutes(b.duration)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-secondary_container text-on_secondary_container uppercase">
                  {b.status}
                </span>
                {tab === 'upcoming' && b.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => setCancelId(b._id)}
                    className="px-3 py-2 rounded-lg bg-surface_container_high font-bold text-sm hover:bg-error_container hover:text-error transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  className="px-3 py-2 rounded-lg bg-surface_container_low font-bold text-sm text-primary"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cancelId && (
        <div className="fixed inset-0 z-[100] bg-on_surface/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white max-w-md w-full rounded-2xl p-8 shadow-ambient">
            <h3 className="text-xl font-bold text-primary mb-2">Cancel booking?</h3>
            <p className="text-sm text-on_surface_variant mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCancelId(null)}
                className="flex-1 py-3 rounded-lg bg-surface_container_high font-bold"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={() => cancelMut.mutate(cancelId)}
                className="flex-1 py-3 rounded-lg bg-error text-white font-bold"
              >
                Cancel booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
