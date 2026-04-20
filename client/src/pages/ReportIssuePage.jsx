import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { timeAgo } from '../utils/format.js';
import { cn } from '../utils/cn.js';

const CATS = [
  { v: 'electrical', l: 'Electrical' },
  { v: 'plumbing', l: 'Plumbing' },
  { v: 'hvac', l: 'HVAC' },
  { v: 'it_equipment', l: 'IT / Equipment' },
  { v: 'furniture', l: 'Furniture' },
  { v: 'structural', l: 'Structural' },
  { v: 'other', l: 'Other' },
];

const PRIOS = [
  { v: 'low', l: 'Low', icon: 'low_priority', mode: 'mid' },
  { v: 'medium', l: 'Medium', icon: 'priority_high', mode: 'mid' },
  { v: 'high', l: 'High', icon: 'warning', mode: 'warn' },
  { v: 'critical', l: 'Critical', icon: 'bolt', mode: 'crit' },
];

export default function ReportIssuePage() {
  const { role } = useAuth();
  const qc = useQueryClient();
  const rq = useQuery({
    queryKey: ['resources-all'],
    queryFn: async () => (await api.get('/api/resources', { params: { limit: 100 } })).data?.data || [],
  });

  const iq = useQuery({
    queryKey: ['my-issues-mini'],
    queryFn: async () => (await api.get('/api/issues', { params: { limit: 5 } })).data?.data || [],
  });

  const [resource, setResource] = useState('');
  const [category, setCategory] = useState('it_equipment');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [files, setFiles] = useState([]);

  const mut = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append('resource', resource);
      fd.append('category', category);
      fd.append('title', title);
      fd.append('description', description);
      fd.append('priority', priority);
      files.slice(0, 5).forEach((f) => fd.append('photos', f));
      return api.post('/api/issues', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      toast.success('Issue submitted.');
      qc.invalidateQueries({ queryKey: ['my-issues-mini'] });
      setTitle('');
      setDescription('');
      setFiles([]);
    },
    onError: (e) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const resources = rq.data || [];

  return (
    <div className="max-w-7xl mx-auto">
      <header className="mb-10">
        <h2 className="text-4xl font-bold tracking-tight text-primary mb-2">Report an Issue</h2>
        <p className="text-primary_fixed_variant text-lg font-normal">
          Help us maintain campus excellence by reporting resource malfunctions.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <section className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-xl p-8 md:p-10 shadow-ambient">
            <form
              className="space-y-8"
              onSubmit={(e) => {
                e.preventDefault();
                if (!resource) return toast.error('Select a resource');
                mut.mutate();
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-primary_fixed_variant ml-1">Resource</label>
                  <select
                    value={resource}
                    onChange={(e) => setResource(e.target.value)}
                    className="w-full bg-surface_container_highest border-none rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
                  >
                    <option value="">Select Resource</option>
                    {resources.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name} · {r.type}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-primary_fixed_variant ml-1">Issue Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-surface_container_highest border-none rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
                  >
                    {CATS.map((c) => (
                      <option key={c.v} value={c.v}>
                        {c.l}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-primary_fixed_variant ml-1">Issue Title</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-surface_container_highest border-none rounded-lg py-3 px-4 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
                    placeholder="E.g. Flickering projector"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-primary_fixed_variant ml-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  required
                  className="w-full bg-surface_container_highest border-none rounded-lg py-3 px-4 leading-relaxed focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
                  placeholder="Provide detailed information about the issue..."
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-primary_fixed_variant ml-1">Priority Level</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {PRIOS.map((p) => (
                    <button
                      key={p.v}
                      type="button"
                      onClick={() => setPriority(p.v)}
                      className={cn(
                        'flex flex-col items-center gap-2 py-4 rounded-xl transition-all text-on_secondary_container border-2 border-transparent',
                        priority === p.v &&
                          (p.mode === 'crit'
                            ? 'bg-error text-white'
                            : p.mode === 'warn'
                              ? 'bg-error_container text-error ring-2 ring-error/20'
                              : 'bg-primary_container text-white')
                      )}
                    >
                      <span className="material-symbols-outlined">{p.icon}</span>
                      <span className="text-xs font-bold">{p.l}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-primary_fixed_variant ml-1">Photo Evidence</label>
                <label className="border-2 border-dashed border-outline_variant/50 rounded-xl p-8 flex flex-col items-center justify-center bg-surface_container_low hover:bg-surface_container_high transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                  />
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
                    <span className="material-symbols-outlined text-primary">upload_file</span>
                  </div>
                  <p className="text-sm font-semibold text-on_surface">Drag and drop images here</p>
                  <p className="text-xs text-on_secondary_container mt-1">Max 5 photos</p>
                  {files.length > 0 && (
                    <p className="text-xs font-bold text-primary mt-3">{files.length} file(s) selected</p>
                  )}
                </label>
              </div>

              <button
                type="submit"
                disabled={mut.isPending}
                className="w-full md:w-auto bg-gradient-to-r from-primary to-primary_container text-white font-bold py-4 px-12 rounded-lg shadow-lg hover:shadow-xl active:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span>Submit Report</span>
                <span className="material-symbols-outlined text-sm">send</span>
              </button>
            </form>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="bg-surface_container_low rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-primary">Recently Reported</h3>
              <span className="text-xs font-bold text-primary_fixed_variant bg-primary_fixed_dim/30 px-2 py-0.5 rounded">
                Live Updates
              </span>
            </div>
            <div className="space-y-4">
              {(iq.data || []).map((issue) => (
                <div key={issue._id} className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <h4 className="text-sm font-bold text-on_surface truncate">{issue.title}</h4>
                    <span className="text-[10px] text-on_secondary_container whitespace-nowrap">{timeAgo(issue.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="bg-surface_container_high text-on_surface_variant text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">
                      {issue.priority}
                    </span>
                    <span className="bg-secondary_container text-on_secondary_container text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">
                      {issue.status?.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
              {!iq.data?.length && <p className="text-sm text-on_surface_variant">No issues yet.</p>}
            </div>
            {['faculty', 'maintenance', 'admin'].includes(role) && (
              <Link to="/issues" className="w-full mt-6 text-sm font-bold text-primary hover:underline flex items-center justify-center gap-1">
                View Issue Tracker <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            )}
          </div>

          <div className="relative overflow-hidden bg-primary_container rounded-xl p-6 text-white">
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-2">Emergency Help?</h3>
              <p className="text-xs text-white/80 leading-relaxed mb-4">
                If this is a life-threatening emergency or immediate structural risk, call campus security directly.
              </p>
              <a className="inline-flex items-center gap-2 bg-white text-primary px-4 py-2 rounded-lg text-sm font-bold" href="tel:+18005550199">
                Call Security
                <span className="material-symbols-outlined text-xs">phone_in_talk</span>
              </a>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10 scale-150 rotate-12">
              <span className="material-symbols-outlined text-[120px]">support_agent</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
