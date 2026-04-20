import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const ROLE_KEYS = [
  { key: 'student', label: 'Student', icon: 'school' },
  { key: 'faculty', label: 'Faculty', icon: 'assignment_ind' },
  { key: 'maintenance', label: 'Staff', icon: 'badge' },
];

export default function SignupPage() {
  const navigate = useNavigate();
  const { login, user, bootstrapping } = useAuth();
  const [name, setName] = useState('');
  const [institutionalId, setInstitutionalId] = useState('');
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  if (!bootstrapping && user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    try {
      await api.post('/api/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        institutionalId: institutionalId.trim(),
      });
      toast.success('Account created. Signing you in…');
      await login({ email: email.trim(), password, role });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed';
      const details = err.response?.data?.details;
      if (Array.isArray(details) && details.length) {
        toast.error(details[0]?.msg || msg);
      } else {
        toast.error(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-surface text-on_surface min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-nav">
        <div className="flex justify-between items-center px-6 md:px-12 py-4 w-full">
          <Link to="/login" className="text-2xl font-bold tracking-tighter text-primary">
            SCRIMS
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-primary_fixed_variant hover:bg-surface_container_low/80 transition-all px-3 py-1.5 rounded-lg text-sm font-medium"
            >
              Sign in
            </Link>
            <button
              type="button"
              className="bg-primary text-white px-5 py-2 rounded-lg text-sm font-bold shadow-sm active:scale-[0.98] transition-transform"
            >
              Contact Support
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center pt-24 pb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern-dots z-0" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary_fixed_dim/20 rounded-full blur-3xl z-0" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-secondary_container/40 rounded-full blur-3xl z-0" />

        <div className="relative z-10 w-full max-w-md px-6">
          <div className="bg-white rounded-xl shadow-ambient overflow-hidden">
            <div className="p-8 pb-0 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-primary_container/10 flex items-center justify-center rounded-xl mb-6">
                <span
                  className="material-symbols-outlined text-primary text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  person_add
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-primary mb-2">Create your account</h1>
              <p className="text-on_secondary_container text-sm leading-relaxed font-normal">
                Register with your institutional email as a student, faculty member, or facilities staff.
              </p>
            </div>

            <form className="p-8 space-y-5" onSubmit={onSubmit}>
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant block">
                  Account type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_KEYS.map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => setRole(r.key)}
                      className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all border-2 border-transparent font-medium ${
                        role === r.key
                          ? 'bg-primary_container text-white font-semibold'
                          : 'bg-surface_container_high text-on_surface hover:bg-surface_container_highest'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{r.icon}</span>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant" htmlFor="name">
                  Full name
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on_secondary_container text-lg">
                    badge
                  </span>
                  <input
                    id="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-surface_container_highest border-none rounded-lg text-on_surface focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all placeholder:text-outline_variant/60 text-sm"
                    placeholder="Jordan Lee"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant"
                  htmlFor="institutional-id"
                >
                  Institutional ID <span className="font-normal opacity-70">(optional)</span>
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on_secondary_container text-lg">
                    numbers
                  </span>
                  <input
                    id="institutional-id"
                    value={institutionalId}
                    onChange={(e) => setInstitutionalId(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-surface_container_highest border-none rounded-lg text-on_surface focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all placeholder:text-outline_variant/60 text-sm"
                    placeholder="e.g. STU10294"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant" htmlFor="email">
                  Institutional email
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on_secondary_container text-lg">
                    alternate_email
                  </span>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-surface_container_highest border-none rounded-lg text-on_surface focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all placeholder:text-outline_variant/60 text-sm"
                    placeholder="you@university.edu"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on_secondary_container text-lg">
                    lock
                  </span>
                  <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3.5 bg-surface_container_highest border-none rounded-lg text-on_surface focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all placeholder:text-outline_variant/60 text-sm"
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on_secondary_container"
                    onClick={() => setShowPw(!showPw)}
                    aria-label="Toggle password visibility"
                  >
                    <span className="material-symbols-outlined text-lg">{showPw ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-xs text-error font-medium">{fieldErrors.password}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  className="text-xs font-bold uppercase tracking-widest text-primary_fixed_variant"
                  htmlFor="confirm"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on_secondary_container text-lg">
                    verified_user
                  </span>
                  <input
                    id="confirm"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-surface_container_highest border-none rounded-lg text-on_surface focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all placeholder:text-outline_variant/60 text-sm"
                    placeholder="Repeat password"
                    required
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-xs text-error font-medium">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-4 bg-gradient-to-br from-primary to-primary_container text-white font-bold rounded-lg shadow-lg shadow-primary/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-60"
              >
                {busy ? 'Creating account…' : 'Create account'}
                <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>

              <p className="text-center text-xs text-on_secondary_container leading-relaxed">
                Admin accounts are issued by your institution — use{' '}
                <Link to="/login" className="font-semibold text-primary_fixed_variant hover:underline">
                  Sign in
                </Link>{' '}
                if you already have access.
              </p>
            </form>

            <div className="px-8 py-6 bg-surface_container_low/50 text-center">
              <p className="text-xs text-on_secondary_container">
                Already registered?{' '}
                <Link to="/login" className="text-primary font-bold hover:underline">
                  Sign in to Dashboard
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-on_secondary_container opacity-60">
            <span className="material-symbols-outlined text-sm">verified_user</span>
            <span className="text-[10px] font-bold uppercase tracking-widest">
              End-to-End Encrypted Institutional Data
            </span>
          </div>
        </div>
      </main>

      <footer className="w-full py-12 px-6 bg-surface_container_low">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-7xl mx-auto items-center">
          <div className="space-y-2">
            <div className="font-bold text-primary">SCRIMS</div>
            <p className="text-on_surface_variant text-sm">
              © 2026 Smart Campus Resource &amp; Issue Management System. All rights reserved.
            </p>
          </div>
          <div className="flex flex-wrap md:justify-end gap-x-6 gap-y-2 text-on_surface_variant text-sm">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <Link to="/login" className="hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
