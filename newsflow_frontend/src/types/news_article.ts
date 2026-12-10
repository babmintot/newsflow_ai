export interface NewsArticle {
  id: string;
  source_id: string;
  title: string;
  content: string | null;
  url: string;
  published_at: string;
  fetched_at: string;
  category: string | null;
  is_blocked: boolean;
  blocked_by: string | null;
  blocked_at: string | null;
}

export interface NewsArticleCreate {
  source_id: string;
  title: string;
  content?: string;
  url: string;
  published_at: string;
  category?: string;
}

export interface NewsArticleUpdate {
  title?: string;
  content?: string;
  url?: string;
  category?: string;
  is_blocked?: boolean;  // ← ДОБАВЛЕНО
}

export interface ArticleListParams {
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  category?: string;
  is_blocked?: boolean;
  source_id?: string;
  published_after?: string;   // ← ДОБАВЛЕНО
  published_before?: string;  // ← ДОБАВЛЕНО
}