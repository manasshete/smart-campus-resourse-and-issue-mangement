import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { cn } from '../../utils/cn.js';

/**
 * @param {'default' | 'nav' | 'sidebar' | 'settings'} variant
 * @param {boolean} compact — when true with variant nav, label shows from sm breakpoint up only
 */
export function LogoutButton({ className, variant = 'default', showLabel = true, compact = false }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function onLogout() {
    setBusy(true);
    try {
      await logout();
      toast.success('Signed out');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Could not sign out. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const styles = pickStyles(variant, showLabel);
  const labelHiddenUntilSm = variant === 'nav' && compact && showLabel;

  return (
    <button
      type="button"
      onClick={onLogout}
      disabled={busy}
      aria-label="Log out"
      className={cn(styles, busy && 'opacity-60 cursor-not-allowed', className)}
    >
      <span
        className={cn(
          'material-symbols-outlined shrink-0',
          variant === 'nav' ? 'text-[24px]' : 'text-[22px]'
        )}
      >
        logout
      </span>
      {showLabel && (
        <span className={cn('font-semibold text-sm', labelHiddenUntilSm && 'hidden sm:inline')}>
          {busy ? 'Signing out…' : 'Log out'}
        </span>
      )}
    </button>
  );
}

function pickStyles(variant, showLabel) {
  if (variant === 'sidebar') {
    return 'w-full flex items-center gap-3 py-3 px-4 rounded-lg font-bold text-sm text-primary_fixed_variant hover:bg-white/50 hover:text-error transition-colors';
  }
  if (variant === 'settings') {
    return 'inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-surface_container_high text-error hover:bg-error_container transition-colors';
  }
  if (variant === 'nav') {
    return cn(
      'inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-primary_fixed_variant hover:bg-surface_container_low hover:text-error transition-colors',
      showLabel && 'sm:gap-2'
    );
  }
  return 'inline-flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm text-error hover:bg-error_container/30 transition-colors';
}
