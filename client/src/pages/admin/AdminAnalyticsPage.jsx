import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAnalytics } from '../../hooks/useAnalytics.js';

const NAVY = '#022448';
const NAVY2 = '#1e3a5f';
const NAVY3 = '#2d486d';

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(30);
  const data = useAnalytics(days);

  const ov = data?.overview;

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">Analytics</h1>
          <p className="text-on_surface_variant font-medium text-lg">
            Institutional performance insights (admin).
          </p>
        </div>
        <div className="flex gap-2 bg-[#f2f4f7] p-2 rounded-xl shadow-sm">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-4 py-2 rounded-lg font-black text-xs uppercase ${
                days === d ? 'bg-white text-primary shadow-sm' : 'text-on_surface_variant'
              }`}
            >
              Last {d} days
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatBig label="Total resources" value={ov?.totalResources ?? '—'} />
        <StatBig label="Total users (active)" value={ov?.totalUsers?.total ?? '—'} />
        <StatBig label="Bookings today" value={ov?.bookingsToday ?? '—'} />
        <StatBig label="Open issues" value={ov?.openIssues ?? '—'} />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <ChartShell title="Resource utilization (%)" subtitle="vs 12 working hours/day">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.utilization || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf0" vertical={false} />
              <XAxis dataKey="resourceName" tick={{ fontSize: 10 }} interval={0} angle={-28} height={70} />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(v) => [`${v}%`, 'Utilization']} />
              <Bar dataKey="utilizationPercent" fill={NAVY} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell title="Booking trends" subtitle="Creations over time">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                stroke={NAVY}
                strokeWidth={3}
                dot={false}
                fill={NAVY}
                fillOpacity={0.08}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartShell>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <ChartShell title="Issues by category">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data?.frequency?.byCategory || []}
                dataKey="count"
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
              >
                {(data?.frequency?.byCategory || []).map((_e, i) => (
                  <Cell key={i} fill={[NAVY, NAVY2, NAVY3, '#5a6374', '#dde1e6'][i % 5]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell title="Avg resolution time (hours)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart layout="vertical" data={data?.resolutionTime || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8ecf0" horizontal={false} />
              <XAxis type="number" />
              <YAxis type="category" dataKey="priority" width={80} />
              <Tooltip />
              <Bar dataKey="avgHours" fill={NAVY} radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>
      </section>

      <section className="bg-white rounded-xl p-8 shadow-ambient">
        <h2 className="text-xl font-bold text-primary mb-6">Top booked resources</h2>
        <div className="space-y-4">
          {(data?.topResources || []).map((r, idx) => (
            <div key={r.resourceId} className="flex items-center gap-4">
              <span className="text-3xl font-black text-outline_variant w-10">{idx + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-primary truncate">{r.resourceName}</p>
                <div className="mt-2 h-2 rounded-full bg-surface_container_high overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary_container rounded-full"
                    style={{
                      width: `${Math.min(100, r.utilizationPercent || 0)}%`,
                    }}
                  />
                </div>
              </div>
              <span className="font-black text-primary">{r.bookingCount}</span>
              <span className="text-xs font-bold text-on_surface_variant w-14 text-right">
                {r.utilizationPercent}%
              </span>
            </div>
          ))}
          {!data?.topResources?.length && (
            <p className="text-sm text-on_surface_variant">No booking data in this window.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function StatBig({ label, value }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-ambient">
      <p className="text-[10px] font-black uppercase tracking-widest text-primary_fixed_variant mb-2">{label}</p>
      <p className="text-4xl font-black text-primary">{value}</p>
    </div>
  );
}

function ChartShell({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-xl p-6 md:p-8 shadow-ambient">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-primary">{title}</h2>
        {subtitle && <p className="text-xs text-on_surface_variant font-medium mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
