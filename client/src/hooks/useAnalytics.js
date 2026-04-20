import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';

export function useAnalytics(days = 30) {
  const q = useQuery({
    queryKey: ['admin-analytics-all', days],
    queryFn: async () => {
      const params = { days };
      const [
        overview,
        utilization,
        trends,
        frequency,
        resolutionTime,
        topResources,
        userActivity,
      ] = await Promise.all([
        api.get('/api/admin/analytics/overview'),
        api.get('/api/admin/analytics/resource-utilization', { params }),
        api.get('/api/admin/analytics/booking-trends', { params }),
        api.get('/api/admin/analytics/issue-frequency', { params }),
        api.get('/api/admin/analytics/resolution-time', { params }),
        api.get('/api/admin/analytics/top-resources', { params: { ...params, limit: 5 } }),
        api.get('/api/admin/analytics/user-activity', { params }),
      ]);

      return {
        overview: overview.data?.data,
        utilization: utilization.data?.data ?? [],
        trends: trends.data?.data ?? [],
        frequency: frequency.data?.data,
        resolutionTime: resolutionTime.data?.data ?? [],
        topResources: topResources.data?.data ?? [],
        userActivity: userActivity.data?.data,
      };
    },
  });

  return {
    ...q.data,
    isLoading: q.isLoading,
    refetch: q.refetch,
    error: q.error,
  };
}
