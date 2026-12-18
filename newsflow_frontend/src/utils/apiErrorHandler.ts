import { AxiosError } from 'axios';
import type { ApiError } from '../types/common';

/**
 * Нормализует поле detail из ApiError в строку.
 * FastAPI возвращает detail как string (HTTPException)
 * или как массив объектов (422 Validation Error).
 */
function normalizeDetail(detail: ApiError['detail'] | undefined): string | null {
  if (!detail) return null;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    // Pydantic validation errors: [{loc: ["body","email"], msg: "...", type: "..."}]
    return detail
      .map((e) => `${(e.loc ?? []).join('.')}: ${e.msg}`)
      .join('; ');
  }
  return null;
}

export function handleApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response) {
      const { status, data } = error.response;
      const errData = data as ApiError;
      const detail = normalizeDetail(errData?.detail);

      switch (status) {
        case 400:
          return detail || 'Неверные данные';
        case 401:
          return detail || 'Не авторизован. Войдите заново.';
        case 403:
          return detail || 'Недостаточно прав для этого действия';
        case 404:
          return detail || 'Ресурс не найден';
        case 409:
          return detail || 'Конфликт данных (дубликат)';
        case 422:
          return detail || 'Ошибка валидации данных';
        case 500:
          return detail || 'Ошибка сервера. Попробуйте позже.';
        default:
          return detail || 'Произошла ошибка';
      }
    }
    return 'Нет соединения с сервером. Проверьте, запущен ли backend.';
  }
  return 'Ошибка при выполнении запроса';
}