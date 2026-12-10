import { AxiosError } from 'axios';
import type { ApiError } from '../types/common';

export function handleApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response) {
      const { status, data } = error.response;
      const errData = data as ApiError;
      switch (status) {
        case 400: return errData?.detail || 'Неверные данные';
        case 404: return errData?.detail || 'Ресурс не найден';
        case 409: return errData?.detail || 'Конфликт данных (дубликат)';
        case 422: return 'Ошибка валидации данных';
        default: return errData?.detail || 'Произошла ошибка';
      }
    }
    return 'Нет соединения с сервером. Проверьте, запущен ли backend.';
  }
  return 'Ошибка при выполнении запроса';
}