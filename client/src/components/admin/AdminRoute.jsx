import { useEffect, useRef } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';

export function AdminRoute() {
  const { user, bootstrapping } = useAuth();
  const alerted = useRef(false);

  useEffect(() => {
    if (!bootstrapping && user && user.role !== 'admin' && !alerted.current) {
      alerted.current = true;
      toast.error('Admin access required');
    }
  }, [bootstrapping, user]);

  if (bootstrapping) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-on_surface_variant font-medium">
        Loading…
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
