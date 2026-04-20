import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';

export function useAdminUsers(filters = {}) {
  const { role, search, isActive, page = 1 } = filters;
  const q = useQuery({
    queryKey: ['admin-users', role, search, isActive, page],
    queryFn: async () => {
      const res = await api.get('/api/admin/users', {
        params: { role, search, isActive, page, limit: 10 },
      });
      return res.data;
    },
  });

  return {
    users: q.data?.data ?? [],
    total: q.data?.total ?? 0,
    pages: q.data?.pages ?? 1,
    page: q.data?.page ?? 1,
    isLoading: q.isLoading,
    refetch: q.refetch,
    error: q.error,
  };
}
