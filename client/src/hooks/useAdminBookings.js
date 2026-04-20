import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';

export function useAdminBookings(filters = {}) {
  const {
    status,
    resourceId,
    userId,
    dateFrom,
    dateTo,
    date,
    page = 1,
    limit = 20,
  } = filters;

  const q = useQuery({
    queryKey: ['admin-bookings', status, resourceId, userId, dateFrom, dateTo, date, page],
    queryFn: async () => {
      const res = await api.get('/api/admin/bookings', {
        params: {
          status,
          resourceId,
          userId,
          dateFrom,
          dateTo,
          date,
          page,
          limit,
        },
      });
      return res.data;
    },
  });

  return {
    bookings: q.data?.data ?? [],
    total: q.data?.total ?? 0,
    pages: q.data?.pages ?? 1,
    page: q.data?.page ?? 1,
    isLoading: q.isLoading,
    refetch: q.refetch,
    error: q.error,
  };
}
