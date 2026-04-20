import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { LogoutButton } from '../ui/LogoutButton.jsx';
import { UserAvatar } from '../ui/UserAvatar.jsx';

export function TopNav() {
  const { user } = useAuth();
  const { unread } = useNotifications();

  const roleLabel =
    user?.role === 'maintenance'
      ? 'Staff'
      : user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1);

  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-nav font-sans tracking-tight">
      <div className="flex justify-between items-center w-full px-4 md:px-8 py-3">
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="text-2xl font-bold tracking-tighter text-primary">
            SCRIMS
          </Link>
          <div className="hidden md:flex relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on_surface_variant">
              search
            </span>
            <input
              type="search"
              placeholder="Search resources..."
              className="bg-surface_container_highest border-none rounded-lg pl-10 pr-4 py-2 w-64 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm outline-none placeholder:text-on_surface_variant/70"
              readOnly
              title="Global search coming soon"
            />
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface_container_high text-primary_fixed_variant text-sm font-semibold">
            <span className="material-symbols-outlined text-sm">shield_person</span>
            {roleLabel}
          </div>
          <button
            type="button"
            className="relative p-2 rounded-lg hover:bg-surface_container_low transition-colors"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined text-primary_fixed_variant text-[26px]">
              notifications
            </span>
            {unread > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full ring-2 ring-white" />
            )}
          </button>
          <Link
            to="/settings"
            className="flex items-center gap-3 pl-2 md:pl-4 md:border-l border-outline_variant/20 rounded-lg hover:bg-surface_container_low/80 transition-colors pr-1"
            title="Profile & settings"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-primary">{user?.name}</p>
              <p className="text-xs text-on_surface_variant">{user?.department || 'Campus'}</p>
            </div>
            <UserAvatar user={user} />
          </Link>
          <LogoutButton variant="nav" showLabel compact />
        </div>
      </div>
    </header>
  );
}
