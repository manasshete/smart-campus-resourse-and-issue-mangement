import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../api/client.js';
import { cn } from '../utils/cn.js';
import { formatDate } from '../utils/format.js';
import { formatDurationMinutes } from '../utils/format.js';

const TYPES = [
  { value: '', label: 'All Resources' },
  { value: 'classroom', label: 'Classrooms & Auditoriums' },
  { value: 'laboratory', label: 'Specialized Labs' },
  { value: 'equipment', label: 'Media Equipment' },
  { value: 'conference_room', label: 'Conference Rooms' },
  { value: 'sports_facility', label: 'Sports Facilities' },
];

function TypeIcon({ type }) {
  const map = {
    classroom: 'school',
    laboratory: 'science',
    equipment: 'inventory_2',
    conference_room: 'groups',
    sports_facility: 'sports_soccer',
  };
  return <span className="material-symbols-outlined text-4xl text-white/90">{map[type] || 'domain'}</span>;
}

function statusChip(status) {
  if (status === 'available') return 'bg-tertiary_fixed text-on_tertiary_fixed_variant';
  if (status === 'under_maintenance') return 'bg-error_container text-error';
  return 'bg-secondary_container text-on_secondary_container';
}

export default function BookResourcePage() {
  const qc = useQueryClient();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [type, setType] = useState('');
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);

  const q = useQuery({
    queryKey: ['resources', { type, date, startTime, endTime, search }],
    queryFn: async () => {
      const res = await api.get('/api/resources', {
        params: {
          limit: 50,
          type: type || undefined,
          date,
          startTime,
          endTime,
        },
      });
      const rows = res.data?.data || [];
      const term = search.trim().toLowerCase();
      return term
        ? rows.filter((r) => r.name.toLowerCase().includes(term) || r.building?.toLowerCase().includes(term))
        : rows;
    },
  });

  const bookMut = useMutation({
    mutationFn: async (payload) => api.post('/api/bookings', payload),
    onSuccess: () => {
      toast.success('Booking confirmed!');
      qc.invalidateQueries({ queryKey: ['resources'] });
      setModal(null);
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Booking failed'),
  });

  const resources = q.data || [];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary mb-2">Book a Resource</h1>
        <p className="text-primary_fixed_variant leading-relaxed opacity-90 max-w-2xl font-normal">
          Browse and reserve classrooms, specialized labs, and high-end equipment across the campus infrastructure.
        </p>
      </div>

      <section className="mb-10 sticky top-20 z-30">
        <div className="bg-surface_container_low p-6 rounded-xl flex flex-wrap gap-6 items-end shadow-nav">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-primary_fixed_variant uppercase tracking-widest mb-2 px-1">
              Resource Type
            </label>
            <div className="relative">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-white border-none rounded-lg py-3 pl-4 pr-10 text-sm font-medium focus:ring-2 focus:ring-primary/20 appearance-none text-on_surface"
              >
                {TYPES.map((t) => (
                  <option key={t.label} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on_surface_variant">
                expand_more
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-primary_fixed_variant uppercase tracking-widest mb-2 px-1">
              Select Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white border-none rounded-lg py-3 px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 text-on_surface"
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs font-bold text-primary_fixed_variant uppercase tracking-widest mb-2 px-1">
              Start
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-white border-none rounded-lg py-3 px-4 text-sm focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs font-bold text-primary_fixed_variant uppercase tracking-widest mb-2 px-1">
              End
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-white border-none rounded-lg py-3 px-4 text-sm focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex-1 min-w-[220px]">
            <label className="block text-xs font-bold text-primary_fixed_variant uppercase tracking-widest mb-2 px-1">
              Search
            </label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or building…"
              className="w-full bg-white border-none rounded-lg py-3 px-4 text-sm focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            type="button"
            onClick={() => q.refetch()}
            className="bg-gradient-to-br from-primary to-primary_container text-white px-8 py-3 rounded-lg font-bold text-sm shadow-lg shadow-primary/10 hover:opacity-90 transition-all active:scale-95 flex items-center gap-2 h-[46px]"
          >
            <span className="material-symbols-outlined text-sm">filter_list</span>
            Search Availability
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {resources.map((r) => (
          <div
            key={r._id}
            className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col relative"
          >
            <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
              <span className="text-[10px] font-black text-primary uppercase">
                {r.type?.slice(0, 2).toUpperCase()}-{String(r._id).slice(-3)}
              </span>
            </div>
            <div className="h-56 overflow-hidden bg-gradient-to-br from-primary to-primary_container flex items-center justify-center relative">
              {r.images?.[0] ? (
                <img src={r.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <TypeIcon type={r.type} />
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col bg-white">
              <div className="flex justify-between items-start mb-4 gap-3">
                <h3 className="text-xl font-bold text-primary">{r.name}</h3>
                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap',
                    statusChip(r.status)
                  )}
                >
                  {r.status?.replace('_', ' ')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-6 text-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary_container text-lg">groups</span>
                  <span className="font-medium text-on_secondary_container">{r.capacity} Capacity</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary_container text-lg">location_on</span>
                  <span className="font-medium text-on_secondary_container">
                    {r.building}
                    {r.floor ? `, ${r.floor}` : ''}
                  </span>
                </div>
              </div>
              {r.amenities?.length ? (
                <div className="flex flex-wrap gap-2 mb-6">
                  {r.amenities.slice(0, 4).map((a) => (
                    <span key={a} className="text-[10px] font-bold px-2 py-1 rounded-full bg-surface_container_high text-on_surface_variant">
                      {a}
                    </span>
                  ))}
                </div>
              ) : null}

              <button
                type="button"
                disabled={r.status !== 'available'}
                onClick={() => setModal({ resource: r })}
                className={cn(
                  'mt-auto w-full py-3 px-4 font-bold text-sm rounded-lg transition-colors',
                  r.status === 'available'
                    ? 'bg-surface_container_high hover:bg-primary hover:text-white text-on_surface'
                    : 'bg-surface_container_high/50 text-on_surface/30 cursor-not-allowed'
                )}
              >
                {r.status === 'available' ? 'Book Now' : 'Unavailable'}
              </button>
            </div>
          </div>
        ))}
      </section>

      {modal?.resource ? (
        <div className="fixed inset-0 z-[100] bg-on_surface/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-ambient overflow-hidden">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-primary mb-1">Confirm Booking</h2>
                  <p className="text-sm text-primary_fixed_variant">Please review your reservation details below.</p>
                </div>
                <button type="button" className="p-2 hover:bg-surface_container_low rounded-full" onClick={() => setModal(null)}>
                  <span className="material-symbols-outlined text-on_surface_variant">close</span>
                </button>
              </div>

              <div className="space-y-3 mb-8">
                <div className="flex justify-between py-3 bg-surface_container_high/60 rounded-lg px-3">
                  <span className="text-sm font-bold text-primary_fixed_variant uppercase tracking-wider">Resource</span>
                  <span className="text-sm font-semibold text-primary text-right">{modal.resource.name}</span>
                </div>
                <div className="flex justify-between py-3 bg-surface_container_high/60 rounded-lg px-3">
                  <span className="text-sm font-bold text-primary_fixed_variant uppercase tracking-wider">Date</span>
                  <span className="text-sm font-semibold text-primary">{formatDate(date)}</span>
                </div>
                <div className="flex justify-between py-3 bg-surface_container_high/60 rounded-lg px-3">
                  <span className="text-sm font-bold text-primary_fixed_variant uppercase tracking-wider">Time</span>
                  <span className="text-sm font-semibold text-primary">
                    {startTime} – {endTime}
                  </span>
                </div>
                <div className="flex justify-between py-3 bg-surface_container_high/60 rounded-lg px-3">
                  <span className="text-sm font-bold text-primary_fixed_variant uppercase tracking-wider">Duration</span>
                  <span className="text-sm font-semibold text-primary">
                    {formatDurationMinutes(
                      (() => {
                        const [sh, sm] = startTime.split(':').map(Number);
                        const [eh, em] = endTime.split(':').map(Number);
                        return eh * 60 + em - (sh * 60 + sm);
                      })()
                    )}
                  </span>
                </div>
              </div>

              <BookingFields
                onConfirm={(fields) =>
                  bookMut.mutate({
                    resource: modal.resource._id,
                    date,
                    startTime,
                    endTime,
                    title: fields.title,
                    attendees: fields.attendees,
                    notes: fields.notes,
                  })
                }
                busy={bookMut.isPending}
                onCancel={() => setModal(null)}
              />
            </div>
            <div className="bg-surface_container_low p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-on_tertiary_fixed_variant" style={{ fontVariationSettings: "'FILL' 1" }}>
                info
              </span>
              <p className="text-[11px] font-medium text-on_tertiary_fixed_variant leading-tight">
                Confirmation will be sent to your institutional email and reflected in your Dashboard instantly.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function BookingFields({ onConfirm, onCancel, busy }) {
  const [title, setTitle] = useState('Department session');
  const [attendees, setAttendees] = useState(10);
  const [notes, setNotes] = useState('');

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant">Purpose</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-surface_container_highest border-none rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant">Attendees</label>
        <input
          type="number"
          min={1}
          value={attendees}
          onChange={(e) => setAttendees(Number(e.target.value))}
          className="w-full bg-surface_container_highest border-none rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full bg-surface_container_highest border-none rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm"
        />
      </div>
      <div className="flex gap-4 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-4 px-6 bg-surface_container_high text-on_surface font-bold text-sm rounded-xl hover:bg-surface_container_highest transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onConfirm({ title, attendees, notes })}
          className="flex-[2] py-4 px-6 bg-gradient-to-br from-primary to-primary_container text-white font-bold text-sm rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-60"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  );
}
