import { format, formatDistanceToNow } from 'date-fns';

export function formatDate(d) {
  if (!d) return '';
  const x = typeof d === 'string' ? new Date(d) : d;
  return format(x, 'MMM d, yyyy');
}

export function formatTimeRange(start, end) {
  return `${start} – ${end}`;
}

export function formatDurationMinutes(mins) {
  if (mins == null) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `${m} min`;
  return `${h}h ${m}m`;
}

export function timeAgo(d) {
  if (!d) return '';
  const x = typeof d === 'string' ? new Date(d) : d;
  return formatDistanceToNow(x, { addSuffix: true });
}
