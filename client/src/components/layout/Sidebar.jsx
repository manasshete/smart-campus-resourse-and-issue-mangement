import { NavLink } from 'react-router-dom';
import { LogoutButton } from '../ui/LogoutButton.jsx';
import { cn } from '../../utils/cn.js';
import { useAuth } from '../../context/AuthContext.jsx';

const ALL = ['student', 'faculty', 'maintenance', 'admin'];

function baseItems(role) {
  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: 'dashboard', roles: ALL },
    {
      to: '/resources',
      label: 'Book Resource',
      icon: 'calendar_add_on',
      roles: ['student', 'faculty', 'admin'],
    },
    {
      to: '/bookings',
      label: 'My Bookings',
      icon: 'event_note',
      roles: ['student', 'faculty', 'admin'],
    },
    {
      to: '/report-issue',
      label: 'Report Issue',
      icon: 'report_problem',
      roles: ['student', 'faculty', 'admin'],
    },
    {
      to: '/issues',
      label: 'Issue Tracker',
      icon: 'bug_report',
      roles: ['faculty', 'maintenance', 'admin'],
    },
    {
      to: '/maintenance',
      label: 'Maintenance',
      icon: 'build',
      roles: ['maintenance', 'admin'],
    },
  ];
  return items.filter((x) => x.roles.includes(role));
}

const ADMIN_ONLY = [
  { to: '/admin/users', label: 'User Management', icon: 'manage_accounts' },
  { to: '/admin/bookings', label: 'All Bookings', icon: 'calendar_month' },
  { to: '/admin/issues', label: 'All Issues', icon: 'assignment' },
  { to: '/admin/analytics', label: 'Analytics', icon: 'analytics' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
];

export function Sidebar() {
  const { role } = useAuth();
  const r = role || 'student';
  const items = baseItems(r);

  return (
    <>
      <aside className="hidden md:flex flex-col gap-2 p-6 h-screen w-72 fixed left-0 top-0 pt-20 bg-[#f7f9fc] z-40 pb-8">
        <div className="mb-8 px-4 rounded-xl bg-white/80 backdrop-blur-md p-4 shadow-nav">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
              <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                account_balance
              </span>
            </div>
            <div>
              <h2 className="text-xl font-black text-primary leading-none tracking-tighter">SCRIMS</h2>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary_fixed_variant mt-1 opacity-70">
                Resource Manager
              </p>
            </div>
          </div>
        </div>
        <nav className="flex flex-col gap-1 overflow-y-auto flex-1 min-h-0">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 py-3 px-4 rounded-lg transition-all font-bold text-sm text-primary_fixed_variant',
                  isActive
                    ? 'bg-white text-primary shadow-sm'
                    : 'hover:bg-white/50 hover:text-primary'
                )
              }
            >
              <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {r === 'admin' && (
            <>
              <div className="py-4 px-2">
                <div className="h-px bg-surface_container_high opacity-80" />
              </div>
              {ADMIN_ONLY.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 py-3 px-4 rounded-lg transition-all font-bold text-sm',
                      isActive
                        ? 'bg-white text-primary shadow-sm'
                        : 'hover:bg-white/50 text-primary_fixed_variant hover:text-primary'
                    )
                  }
                >
                  <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                  <span className="flex-1 flex items-center gap-2 min-w-0">
                    <span className="truncate">{item.label}</span>
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 shrink-0">
                      Admin
                    </span>
                  </span>
                </NavLink>
              ))}
            </>
          )}

          {r !== 'admin' && (
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 py-3 px-4 rounded-lg transition-all font-bold text-sm text-primary_fixed_variant',
                  isActive
                    ? 'bg-white text-primary shadow-sm'
                    : 'hover:bg-white/50 hover:text-primary'
                )
              }
            >
              <span className="material-symbols-outlined text-[22px]">settings</span>
              Settings
            </NavLink>
          )}
        </nav>
        <div className="mt-auto pt-6 shrink-0">
          <LogoutButton variant="sidebar" />
        </div>
      </aside>
    </>
  );
}
