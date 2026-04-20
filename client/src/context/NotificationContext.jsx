import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useMemo } from 'react';
import { api } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const NotificationContext = createContext(null);

async function fetchNotifications(page = 1) {
  const res = await api.get('/api/notifications', { params: { page, limit: 50 } });
  return res.data;
}

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ['notifications'],
    queryFn: () => fetchNotifications(1),
    enabled: !!user,
  });

  const invalid = () => qc.invalidateQueries({ queryKey: ['notifications'] });

  const markRead = useMutation({
    mutationFn: async (id) => api.put(`/api/notifications/${id}/read`),
    onSuccess: invalid,
  });

  const markAllRead = useMutation({
    mutationFn: async () => api.put('/api/notifications/read-all'),
    onSuccess: invalid,
  });

  const list = q.data?.data ?? [];
  const unread = list.filter((n) => !n.isRead).length;

  const value = useMemo(
    () => ({
      notifications: list,
      unread,
      loading: q.isLoading,
      refetch: q.refetch,
      markRead,
      markAllRead,
    }),
    [list, unread, q.isLoading, q.refetch, markRead, markAllRead]
  );

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be within NotificationProvider');
  return ctx;
}
