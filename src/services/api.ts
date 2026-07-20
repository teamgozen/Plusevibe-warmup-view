import axios, { type AxiosInstance } from 'axios';
import type { WarmupApiResponse, DashboardConfig, Tag } from '@/types/warmup';

class ApiService {
    private axiosInstance: AxiosInstance;

    constructor() {
        this.axiosInstance = axios.create({
            baseURL: 'https://api.plusvibe.ai/api/v1',
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    /**
     * Fetch warmup accounts for a given workspace.
     *
     * The PlusVibe `/account/list` endpoint paginates via `skip`/`limit` and
     * returns no total-count or has-more field — just an `accounts` array. When
     * `limit` is omitted the server caps the response (1000), so we must page
     * through explicitly, requesting batches until one comes back smaller than
     * the page size (meaning we've reached the end).
     *
     * @param config - Dashboard configuration with workspaceId and apiKey
     * @returns Promise with all warmup accounts across every page
     */
    async fetchWarmupAccounts(config: DashboardConfig): Promise<WarmupApiResponse> {
        const PAGE_SIZE = 1000;
        const MAX_PAGES = 100; // safety cap (100k accounts) to avoid an infinite loop
        const allAccounts: WarmupApiResponse['accounts'] = [];

        for (let page = 0; page < MAX_PAGES; page++) {
            const response = await this.axiosInstance.get<WarmupApiResponse>(
                '/account/list',
                {
                    params: {
                        workspace_id: config.workspaceId,
                        skip: page * PAGE_SIZE,
                        limit: PAGE_SIZE,
                    },
                    headers: {
                        'x-api-key': config.apiKey,
                    },
                }
            );

            const batch = response.data?.accounts ?? [];
            allAccounts.push(...batch);

            // A short (or empty) page means there are no more results to fetch.
            if (batch.length < PAGE_SIZE) {
                break;
            }
        }

        return { accounts: allAccounts };
    }

    /**
     * Fetch tags for a given workspace
     * @param config - Dashboard configuration with workspaceId and apiKey
     * @returns Promise with tags array
     */
    async fetchTags(config: DashboardConfig): Promise<Tag[]> {
        const response = await this.axiosInstance.get<Tag[]>(
            '/tags/list',
            {
                params: {
                    workspace_id: config.workspaceId,
                },
                headers: {
                    'x-api-key': config.apiKey,
                },
            }
        );

        return response.data;
    }
}

// Export singleton instance
export const apiService = new ApiService();

// Export type for testing/mocking
export type { ApiService };
