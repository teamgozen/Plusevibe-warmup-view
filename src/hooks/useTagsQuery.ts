import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import type { DashboardConfig, Tag } from '@/types/warmup';

interface UseTagsQueryOptions {
    config: DashboardConfig | null;
    enabled?: boolean;
}

export function useTagsQuery({ config, enabled = true }: UseTagsQueryOptions) {
    return useQuery<Tag[], Error>({
        queryKey: ['tags', config?.workspaceId, config?.apiKey],
        queryFn: async () => {
            if (!config) {
                throw new Error('Configuration is required');
            }
            return apiService.fetchTags(config);
        },
        enabled: enabled && !!config?.workspaceId && !!config?.apiKey,
        staleTime: 15 * 60 * 1000, // 15 minutes - tags don't change often
        gcTime: 30 * 60 * 1000, // 30 minutes
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
}
