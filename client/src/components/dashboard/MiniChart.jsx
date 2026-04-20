import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

export function MiniChart({ data }) {
  const chartData = (data || []).slice(0, 5).map((d) => ({
    name: d.name?.slice(0, 10) || 'Res',
    u: d.utilizationPct ?? d.u ?? 0,
  }));

  return (
    <div className="bg-primary p-6 rounded-xl relative overflow-hidden shadow-sm">
      <div className="relative z-10">
        <h3 className="text-white font-bold text-lg mb-4">Space Utilization</h3>
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.06)' }}
                contentStyle={{
                  borderRadius: 12,
                  border: 'none',
                  boxShadow: '0 8px 40px rgb(0 28 59 / 0.08)',
                }}
              />
              <Bar dataKey="u" fill="rgba(255,255,255,0.35)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between items-center text-white/80 text-xs font-bold mt-2">
          <span>Top resources</span>
          <span className="text-lg text-white">
            {chartData.length ? `${Math.round(chartData[chartData.length - 1].u)}%` : '—'}
          </span>
        </div>
      </div>
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl -mr-16 -mt-16 rounded-full" />
    </div>
  );
}
