import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
function borderClass(border) {
  if (border === 'critical') return 'border-l-4 border-red-500';
  if (border === 'resolved') return 'border-l-4 border-emerald-500';
  if (border === 'booking' || border === 'booking_cancel') return 'border-l-4 border-amber-400';
  if (border === 'assigned') return 'border-l-4 border-blue-500';
  return 'border-l-4 border-surface_container_high';
}

export function AdminActivityFeed() {
  const q = useQuery({
    queryKey: ['admin-activity'],
    queryFn: async () => {
      const res = await api.get('/api/admin/activity/recent');
      return res.data?.data || [];
    },
  });

  return (
    <section className="bg-white rounded-xl p-6 md:p-8 shadow-ambient">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-primary">Recent activity</h2>
        <Link to="/admin/bookings" className="text-xs font-bold text-primary_fixed_variant hover:underline">
          All bookings
        </Link>
      </div>
      <div className="space-y-3">
        {(q.data || []).map((ev) => (
          <div
            key={ev.id}
            className={`flex gap-4 p-4 rounded-xl bg-surface_container_low ${borderClass(ev.border)}`}
          >
            <div className="w-10 h-10 rounded-lg bg-primary_container flex items-center justify-center text-white shrink-0">
              <span className="material-symbols-outlined text-xl">bolt</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-primary text-sm">{ev.label}</p>
              <p className="text-xs text-on_surface_variant truncate">{ev.detail}</p>
              <p className="text-[10px] text-outline_variant font-bold uppercase tracking-wider mt-1">{ev.meta}</p>
            </div>
          </div>
        ))}
        {!q.data?.length && !q.isLoading && (
          <p className="text-sm text-on_surface_variant text-center py-8">No recent events.</p>
        )}
      </div>
    </section>
  );
}
