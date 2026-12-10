export interface NewsSource {
  id: string;
  name: string;
  url: string;
  rss_feed_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface NewsSourceCreate {
  name: string;
  url: string;
  rss_feed_url?: string;
  is_active?: boolean;
}

export interface NewsSourceUpdate {
  name?: string;
  url?: string;
  rss_feed_url?: string;
  is_active?: boolean;
}

export interface SourceListParams {
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  is_active?: boolean;
}