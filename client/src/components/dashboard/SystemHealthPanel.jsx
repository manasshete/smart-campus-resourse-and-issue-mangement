import { Link } from 'react-router-dom';

export function SystemHealthPanel({ overview }) {
  const total = overview?.totalResources ?? 0;
  const available = Math.max(0, total - (overview?.resourcesUnderMaintenance ?? 0));
  const pct = total ? Math.round((available / total) * 100) : 0;
  const openIssues = overview?.openIssues ?? 0;
  const bookingsToday = overview?.bookingsToday ?? 0;

  return (
    <section className="bg-white rounded-xl p-6 md:p-8 shadow-ambient">
      <h2 className="text-xl font-bold text-primary mb-6">System health</h2>
      <div className="space-y-5">
        <div>
          <div className="flex justify-between text-xs font-bold text-primary_fixed_variant uppercase tracking-widest mb-2">
            <span>Resources available</span>
            <span>
              {available}/{total || '—'}
            </span>
          </div>
          <div className="h-2 rounded-full bg-surface_container_high overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-primary_container rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <div className="flex justify-between items-center py-3">
          <span className="text-sm font-medium text-on_surface_variant">Unresolved issues</span>
          <Link to="/admin/issues" className="font-black text-error text-lg">
            {openIssues}
          </Link>
        </div>
        <div className="flex justify-between items-center py-3">
          <span className="text-sm font-medium text-on_surface_variant">Bookings today</span>
          <Link to="/admin/bookings" className="font-black text-primary text-lg">
            {bookingsToday}
          </Link>
        </div>
        <div className="flex justify-between items-center py-3 opacity-70">
          <span className="text-sm font-medium text-on_surface_variant">Staff online</span>
          <span className="text-sm font-bold text-on_surface_variant">—</span>
        </div>
      </div>
    </section>
  );
}
