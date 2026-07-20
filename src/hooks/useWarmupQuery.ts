import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import type { DashboardConfig, WarmupApiResponse } from '@/types/warmup';

interface UseWarmupQueryOptions {
    config: DashboardConfig | null;
    enabled?: boolean;
}

export function useWarmupQuery({ config, enabled = true }: UseWarmupQueryOptions) {
    return useQuery<WarmupApiResponse, Error>({
        queryKey: ['warmup-accounts', config?.workspaceId, config?.apiKey],
        queryFn: async () => {
            if (!config) {
                throw new Error('Configuration is required');
            }
            return apiService.fetchWarmupAccounts(config);
        },
        enabled: enabled && !!config?.workspaceId && !!config?.apiKey,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
}
