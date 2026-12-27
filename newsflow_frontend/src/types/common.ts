
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}
// === ПР-13: Тип для ошибок API (FastAPI HTTPException) ===
export interface ApiError {
  detail: string | Array<{
    loc: (string | number)[];
    msg: string;
    type: string;
  }>;
  error_code?: string;
  field?: string;
  entity?: string;
  id?: string;
}
// === ПР-5: Состояние сортировки ===
export type SortState = {
  field: string;
  order: 'asc' | 'desc';
};