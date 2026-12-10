// Фильтры для статей
export type ArticleFilters = {
  search?: string;
  category?: string;
  is_blocked?: boolean;
  source_id?: string;
  published_after?: string;
  published_before?: string;
};

// Фильтры для пользователей (было interface, стало type)
export type UserFilters = {
  search?: string;
  role?: string;
  created_after?: string;
  created_before?: string;
};

// Фильтры для источников (было interface, стало type)
export type SourceFilters = {
  search?: string;
  is_active?: boolean;
};

// Состояние сортировки
export type SortOrder = 'asc' | 'desc';

export interface SortState {
  field: string;
  order: SortOrder;
}

// Константы
export const ARTICLE_CATEGORIES = [
  'programming',
  'ai',
  'business',
  'gadgets',
] as const;

export const USER_ROLES = [
  'reader',
  'admin',
  'analyst',
] as const;

// Подписи для chips
export const FILTER_LABELS: Record<string, string> = {
  search: 'Поиск',
  category: 'Категория',
  is_blocked: 'Статус',
  source_id: 'Источник',
  published_after: 'Опубликовано после',
  published_before: 'Опубликовано до',
  role: 'Роль',
  is_active: 'Активен',
  created_after: 'Создано после',
  created_before: 'Создано до',
};