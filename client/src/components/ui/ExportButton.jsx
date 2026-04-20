import { useState } from 'react';
import { api } from '../../api/client.js';

export function ExportButton({ endpoint, filename = 'export.csv', filters = {}, label = 'Export CSV' }) {
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const res = await api.get(endpoint, {
        params: filters,
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={run}
      className="px-5 py-2.5 rounded-lg font-bold text-sm bg-surface_container_high text-primary hover:bg-surface_container_high/80 disabled:opacity-50"
    >
      {busy ? 'Exporting…' : label}
    </button>
  );
}
