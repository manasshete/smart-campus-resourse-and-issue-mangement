import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AdminActivityFeed } from '../components/dashboard/AdminActivityFeed.jsx';
import { AdminQuickActions } from '../components/dashboard/AdminQuickActions.jsx';
import { SystemHealthPanel } from '../components/dashboard/SystemHealthPanel.jsx';
import { MiniChart } from '../components/dashboard/MiniChart.jsx';
import { StatsCard } from '../components/dashboard/StatsCard.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';
import { timeAgo } from '../utils/format.js';

async function overview() {
  const res = await api.get('/api/analytics/overview');
  return res.data?.data;
}

async function utilization() {
  const res = await api.get('/api/analytics/resource-utilization');
  return res.data?.data || [];
}

async function resources(params) {
  const res = await api.get('/api/resources', { params: { ...params, limit: 50 } });
  return res.data;
}

async function recentIssues() {
  const res = await api.get('/api/issues', { params: { limit: 5, page: 1 } });
  return res.data?.data || [];
}

function statusChip(status) {
  const s = status?.toLowerCase?.() || '';
  if (s === 'available')
    return 'bg-tertiary_fixed text-on_tertiary_fixed_variant';
  if (s === 'booked' || s === 'occupied')
    return 'bg-secondary_container text-on_secondary_container';
  if (s === 'under_maintenance')
    return 'bg-error_container text-error';
  return 'bg-surface_container_high text-on_surface_variant';
}

export default function DashboardPage() {
  const { user, role } = useAuth();
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const oq = useQuery({ queryKey: ['analytics-overview'], queryFn: overview });
  const uq = useQuery({ queryKey: ['analytics-util'], queryFn: utilization });
  const rq = useQuery({
    queryKey: ['dashboard-resources'],
    queryFn: () => resources({}),
  });
  const iq = useQuery({ queryKey: ['dashboard-issues'], queryFn: recentIssues });

  const adminOverview = useQuery({
    queryKey: ['admin-analytics-overview'],
    queryFn: async () => (await api.get('/api/admin/analytics/overview')).data?.data,
    enabled: role === 'admin',
  });

  const stats = oq.data || {};

  return (
    <div className="max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-primary mb-2">
            {greet}, {user?.name?.split(' ')[0]}.
          </h1>
          <p className="text-on_surface_variant font-medium text-lg leading-relaxed max-w-2xl">
            Monitor campus operational flow, manage facility bookings, and address infrastructure issues with
            precision.
          </p>
        </div>
        <Link
          to="/resources"
          className="bg-gradient-to-br from-primary to-primary_container text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/10 hover:opacity-90 transition-all"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          New Booking
        </Link>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 overflow-x-auto">
        <StatsCard
          icon="inventory_2"
          label="Total Resources"
          value={stats.totalResources}
          badge="GLOBAL"
          badgeTone="neutral"
        />
        <StatsCard
          icon="calendar_today"
          label="Active Bookings Today"
          value={stats.bookingsToday}
          badge="LIVE"
          badgeTone="live"
        />
        <StatsCard
          icon="error"
          label="Open Issues"
          value={stats.openIssues}
          badge="URGENT"
          badgeTone="urgent"
        />
        <StatsCard
          icon="task_alt"
          label="Resolved This Week"
          value={stats.resolvedThisWeek}
          badge="WEEKLY"
          badgeTone="weekly"
        />
      </section>

      {role === 'admin' && (
        <div className="mb-10">
          <AdminQuickActions />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2">
              <AdminActivityFeed />
            </div>
            <div>
              <SystemHealthPanel overview={adminOverview.data} />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 space-y-10">
          <section className="bg-surface_container_low rounded-xl p-6 md:p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-primary">Resource Availability</h2>
                <p className="text-on_surface_variant text-sm font-medium">
                  Real-time status of academic facilities ({formatDate(new Date())})
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="p-2 rounded-lg bg-white text-on_surface_variant hover:bg-primary hover:text-white transition-all"
                  aria-label="Filters"
                >
                  <span className="material-symbols-outlined">filter_list</span>
                </button>
                <button
                  type="button"
                  className="p-2 rounded-lg bg-white text-on_surface_variant hover:bg-primary hover:text-white transition-all"
                  aria-label="Grid"
                >
                  <span className="material-symbols-outlined">grid_view</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-bold uppercase tracking-widest text-primary_fixed_variant">
                    <th className="pb-4 pr-4">Resource</th>
                    <th className="pb-4 pr-4">Type</th>
                    <th className="pb-4 pr-4">Location</th>
                    <th className="pb-4 pr-4">Capacity</th>
                    <th className="pb-4 pr-4">Status</th>
                    <th className="pb-4">Action</th>
                  </tr>
                </thead>
                <tbody className="gap-3">
                  {(rq.data?.data || []).slice(0, 8).map((r) => (
                    <tr key={r._id} className="align-middle">
                      <td className="py-3 pr-4 font-bold text-primary">{r.name}</td>
                      <td className="py-3 pr-4 text-on_surface_variant capitalize">{r.type?.replace('_', ' ')}</td>
                      <td className="py-3 pr-4 text-on_surface_variant">
                        {r.building}
                        {r.floor ? `, ${r.floor}` : ''}
                      </td>
                      <td className="py-3 pr-4 text-on_surface_variant">{r.capacity}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusChip(r.status)}`}
                        >
                          {r.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3">
                        {r.status === 'available' ? (
                          <Link to="/resources" className="text-primary font-bold text-sm underline underline-offset-4">
                            Book Now
                          </Link>
                        ) : (
                          <span className="text-on_surface_variant text-xs font-medium italic">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-primary">Critical Incidents</h2>
              {['faculty', 'maintenance', 'admin'].includes(role) && (
                <Link to="/issues" className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                  View Tracker <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              )}
            </div>
            <div className="space-y-4">
              {(iq.data || []).map((issue) => (
                <div
                  key={issue._id}
                  className="bg-white p-5 rounded-xl flex items-center gap-6 shadow-sm hover:bg-surface_container_low transition-colors"
                >
                  <div
                    className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg ${
                      issue.priority === 'high' || issue.priority === 'critical'
                        ? 'bg-error_container text-error'
                        : 'bg-tertiary_fixed text-on_tertiary_fixed_variant'
                    }`}
                  >
                    <span className="material-symbols-outlined">priority_high</span>
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <span className="text-[10px] font-bold bg-surface_container_high text-on_surface_variant px-2 py-0.5 rounded tracking-tighter uppercase">
                        {issue.priority} priority
                      </span>
                      <span className="text-xs text-on_surface_variant font-medium">
                        {timeAgo(issue.createdAt)}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-on_surface truncate">{issue.title}</h4>
                    <p className="text-xs text-on_surface_variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">location_on</span>
                      {issue.resource?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="px-3 py-1 rounded-full bg-secondary_container text-on_secondary_container text-[10px] font-bold uppercase">
                      {issue.status?.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
              {!iq.data?.length && (
                <div className="bg-white rounded-xl p-8 text-center text-on_surface_variant text-sm">
                  No recent issues.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-10">
          <section className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-primary uppercase text-xs tracking-widest">Resource Timeline</h3>
              <span className="text-xs font-bold text-on_surface_variant">
                {new Date().toLocaleString('default', { month: 'short', year: 'numeric' })}
              </span>
            </div>
            <p className="text-sm text-on_surface_variant leading-relaxed">
              Use <span className="font-bold text-primary">Book Resource</span> to check live availability for your
              selected date and time window.
            </p>
          </section>

          <MiniChart data={uq.data || []} />

          <section className="bg-surface_container_low rounded-xl p-6">
            <h3 className="font-bold text-primary_fixed_variant uppercase text-[10px] tracking-widest mb-4">
              System Nodes
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-on_surface_variant font-medium">API Gateway</span>
                <span className="flex items-center gap-1.5 text-on_tertiary_fixed_variant font-bold">
                  <span className="w-2 h-2 rounded-full bg-tertiary_fixed" /> ACTIVE
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on_surface_variant font-medium">Booking Service</span>
                <span className="flex items-center gap-1.5 text-on_tertiary_fixed_variant font-bold">
                  <span className="w-2 h-2 rounded-full bg-tertiary_fixed" /> ACTIVE
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on_surface_variant font-medium">Notifications</span>
                <span className="flex items-center gap-1.5 text-on_secondary_container font-bold">
                  <span className="w-2 h-2 rounded-full bg-secondary_container" /> STANDBY
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
