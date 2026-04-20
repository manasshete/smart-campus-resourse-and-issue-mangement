export function StatusTimeline({ logs = [] }) {
  if (!logs.length) {
    return (
      <p className="text-sm text-on_surface_variant font-medium py-4">No maintenance history yet.</p>
    );
  }

  return (
    <div className="relative pl-6 space-y-6">
      <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-surface_container_high rounded-full" />
      {logs.map((log, i) => (
        <div key={log._id || i} className="relative">
          <div
            className={`absolute -left-[18px] top-1.5 w-3 h-3 rounded-full ring-4 ring-white ${
              i === 0 ? 'bg-primary' : 'bg-primary_fixed_variant'
            }`}
          />
          <div className="bg-surface_container_low rounded-lg p-4">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold text-primary">{log.updatedBy?.name || 'Staff'}</span>
              {log.previousStatus && (
                <>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface_container_high text-on_surface_variant font-bold">
                    {log.previousStatus}
                  </span>
                  <span className="text-on_surface_variant">→</span>
                </>
              )}
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-tertiary_fixed text-on_tertiary_fixed_variant font-bold">
                {log.newStatus || '—'}
              </span>
            </div>
            {log.notes && <p className="text-sm text-on_surface_variant">{log.notes}</p>}
            <p className="text-[11px] text-outline_variant mt-2 font-medium">
              {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
              {log.timeSpent ? ` · ${log.timeSpent} min` : ''}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
