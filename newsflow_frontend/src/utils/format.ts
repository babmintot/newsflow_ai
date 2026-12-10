// src/utils/format.ts

/** Единая локаль для всего приложения */
const LOCALE = 'ru-RU';

/**
 * Полное форматирование даты и времени.
 * Пример: "2026-12-08T18:02:00" → "08.12.2026, 18:02"
 */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Короткая дата (только день/месяц/год) — для осей графиков и таблиц.
 * Пример: "2026-12-08" → "08.12.2026"
 * Если строка невалидна — возвращает её без изменений.
 */
export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString(LOCALE);
}

/**
 * Форматирование чисел с разделителями разрядов.
 * Пример: 1250000 → "1 250 000"
 */
export function fmtNum(n: number): string {
  return n.toLocaleString(LOCALE);
}

/**
 * Форматирование весовых коэффициентов (3 знака после запятой).
 * Пример: 0.8375 → "0.838"
 */
export function fmtWeight(n: number): string {
  return n.toFixed(3);
}