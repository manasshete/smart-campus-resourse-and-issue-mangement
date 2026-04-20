import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';

export function useAdminIssues(filters = {}) {
  const {
    status,
    priority,
    category,
    resourceId,
    assignedTo,
    dateFrom,
    dateTo,
    page = 1,
    limit = 20,
  } = filters;

  const q = useQuery({
    queryKey: [
      'admin-issues',
      status,
      priority,
      category,
      resourceId,
      assignedTo,
      dateFrom,
      dateTo,
      page,
    ],
    queryFn: async () => {
      const res = await api.get('/api/admin/issues', {
        params: {
          status,
          priority,
          category,
          resourceId,
          assignedTo,
          dateFrom,
          dateTo,
          page,
          limit,
        },
      });
      return res.data;
    },
  });

  return {
    issues: q.data?.data ?? [],
    total: q.data?.total ?? 0,
    pages: q.data?.pages ?? 1,
    page: q.data?.page ?? 1,
    isLoading: q.isLoading,
    refetch: q.refetch,
    error: q.error,
  };
}
