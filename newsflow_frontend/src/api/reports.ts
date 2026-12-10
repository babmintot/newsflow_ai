import { apiClient } from './client';

// === Типы ответов (точно под ваш backend) ===

export interface KPISummary {
  total_users: number;
  total_articles: number;
  active_sources: number;
  interactions_period: number;
  avg_interest_weight: number;
  blocked_articles: number;
  period: string;
}

export interface CategoryStat {
  category: string;
  count: number;
}

export interface RoleStat {
  role: string;
  count: number;
}

export interface SourceStat {
  source: string;
  article_count: number;
}

export interface ActivityStat {
  period: string;
  count: number;
}

// === API-методы ===

export const reportsApi = {
  // KPI для дашборда
  getKPI: async (period = 'month'): Promise<KPISummary> => {
    const response = await apiClient.get<KPISummary>(
      `/reports/dashboard/kpi?period=${period}`
    );
    return response.data;
  },

  // Статьи по категориям — ТЕПЕРЬ С ДАТАМИ ← НОВОЕ
  getArticlesByCategory: async (
    dateFrom?: string,
    dateTo?: string
  ): Promise<CategoryStat[]> => {
    const params = new URLSearchParams();
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);

    const response = await apiClient.get<CategoryStat[]>(
      `/reports/analytics/articles-by-category?${params.toString()}`
    );
    return response.data;
  },

  // Пользователи по ролям (для PieChart)
  getUsersByRole: async (): Promise<RoleStat[]> => {
    const response = await apiClient.get<RoleStat[]>(
      '/reports/analytics/users-by-role'
    );
    return response.data;
  },

  // Топ источников — ТЕПЕРЬ С ДАТАМИ ← НОВОЕ
  getTopSources: async (
    limit = 10,
    dateFrom?: string,
    dateTo?: string
  ): Promise<SourceStat[]> => {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);

    const response = await apiClient.get<SourceStat[]>(
      `/reports/analytics/top-sources?${params.toString()}`
    );
    return response.data;
  },

  // Активность по датам (для LineChart)
  getActivityByDate: async (period = 'month'): Promise<ActivityStat[]> => {
    const response = await apiClient.get<ActivityStat[]>(
      `/reports/analytics/activity-by-date?period=${period}`
    );
    return response.data;
  },

  // === Экспорт (возвращают Blob) — ТЕПЕРЬ С ДАТАМИ ← НОВОЕ ===

  exportCategoryCSV: async (
    dateFrom?: string,
    dateTo?: string
  ): Promise<Blob> => {
    const params = new URLSearchParams();
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);

    const response = await apiClient.get(
      `/reports/export/articles-by-category/csv?${params.toString()}`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  exportCategoryExcel: async (
    dateFrom?: string,
    dateTo?: string
  ): Promise<Blob> => {
    const params = new URLSearchParams();
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);

    const response = await apiClient.get(
      `/reports/export/articles-by-category/excel?${params.toString()}`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  exportFullPDF: async (): Promise<Blob> => {
    const response = await apiClient.get(
      '/reports/export/full-report/pdf',
      { responseType: 'blob' }
    );
    return response.data;
  },
};