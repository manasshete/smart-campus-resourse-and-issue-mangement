export function DataTable({
  columns,
  data,
  isLoading,
  emptyMessage = 'No data yet.',
  onRowClick,
  selectable,
  selectedIds,
  onToggleRow,
  onToggleAll,
}) {
  const allIds = data.map((row) => row._id || row.id).filter(Boolean);
  const allSelected = allIds.length > 0 && allIds.every((id) => selectedIds?.includes(id));

  return (
    <div className="bg-white rounded-xl shadow-ambient overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-surface_container_low">
            <tr>
              {selectable && (
                <th className="px-4 py-3 text-left w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => onToggleAll?.(!allSelected)}
                    className="rounded border-outline_variant"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-primary_fixed_variant whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {selectable && (
                    <td className="px-4 py-4">
                      <div className="h-4 bg-surface_container_high rounded w-4" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-4">
                      <div className="h-4 bg-surface_container_high rounded w-full max-w-[120px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-6 py-16 text-center text-on_surface_variant font-medium"
                >
                  <span className="material-symbols-outlined text-4xl text-outline_variant block mb-2">
                    inventory_2
                  </span>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => {
                const id = row._id || row.id;
                return (
                  <tr
                    key={id || idx}
                    onClick={() => onRowClick?.(row)}
                    className={`hover:bg-surface_container_low/80 ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    {selectable && (
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds?.includes(id)}
                          onChange={() => onToggleRow?.(id)}
                          className="rounded border-outline_variant"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3 text-on_surface align-middle">
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
