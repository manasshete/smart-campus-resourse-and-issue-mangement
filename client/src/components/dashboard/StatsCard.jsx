import { useEffect, useState } from 'react';
import { cn } from '../../utils/cn.js';

export function StatsCard({ label, value, badge, badgeTone = 'neutral', icon, accent }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    const steps = 24;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(Math.round((target * i) / steps));
      if (i >= steps) clearInterval(id);
    }, 18);
    return () => clearInterval(id);
  }, [value]);

  const badgeCls =
    badgeTone === 'live'
      ? 'bg-secondary_container text-on_secondary_container'
      : badgeTone === 'urgent'
        ? 'bg-error_container text-error'
        : badgeTone === 'weekly'
          ? 'bg-tertiary_fixed text-on_tertiary_fixed_variant'
          : 'bg-surface_container_high text-on_surface_variant';

  return (
    <div
      className={cn(
        'bg-white p-6 rounded-xl shadow-sm border-none group hover:bg-primary transition-all duration-300 cursor-default'
      )}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 rounded-lg bg-surface_container_low group-hover:bg-primary_container transition-colors">
          <span className="material-symbols-outlined text-primary group-hover:text-white">{icon}</span>
        </div>
        {badge ? (
          <span className={cn('text-xs font-bold px-2 py-1 rounded', badgeCls)}>{badge}</span>
        ) : null}
      </div>
      <h3 className="text-3xl font-bold text-on_surface group-hover:text-white mb-1 tracking-tight">{n}</h3>
      <p className="text-on_surface_variant group-hover:text-white/90 font-medium text-sm">{label}</p>
    </div>
  );
}
