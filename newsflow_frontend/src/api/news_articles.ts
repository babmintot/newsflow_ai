// src/api/news_articles.ts
import { apiClient } from './client';
import type { NewsArticle, NewsArticleCreate, NewsArticleUpdate, ArticleListParams, PaginatedResponse } from '@/types';

export const articlesApi = {
  getAll: (params: ArticleListParams): Promise<PaginatedResponse<NewsArticle>> =>
    apiClient.get('/articles/', { params }).then((r) => r.data),

  getById: (id: string): Promise<NewsArticle> =>
    apiClient.get(`/articles/${id}`).then((r) => r.data),

  create: (data: NewsArticleCreate): Promise<NewsArticle> =>
    apiClient.post('/articles/', data).then((r) => r.data),

  update: (id: string, data: NewsArticleUpdate): Promise<NewsArticle> =>
    apiClient.put(`/articles/${id}`, data).then((r) => r.data),

  delete: (id: string): Promise<void> =>
    apiClient.delete(`/articles/${id}`).then(() => undefined),
};