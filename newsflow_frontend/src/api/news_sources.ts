// src/api/news_sources.ts
import { apiClient } from './client';
import type { NewsSource, NewsSourceCreate, NewsSourceUpdate, SourceListParams, PaginatedResponse } from '@/types';

export const sourcesApi = {
  getAll: (params: SourceListParams): Promise<PaginatedResponse<NewsSource>> =>
    apiClient.get('/news-sources/', { params }).then((r) => r.data),

  getById: (id: string): Promise<NewsSource> =>
    apiClient.get(`/news-sources/${id}`).then((r) => r.data),

  create: (data: NewsSourceCreate): Promise<NewsSource> =>
    apiClient.post('/news-sources/', data).then((r) => r.data),

  update: (id: string, data: NewsSourceUpdate): Promise<NewsSource> =>
    apiClient.put(`/news-sources/${id}`, data).then((r) => r.data),

  delete: (id: string): Promise<void> =>
    apiClient.delete(`/news-sources/${id}`).then(() => undefined),
};