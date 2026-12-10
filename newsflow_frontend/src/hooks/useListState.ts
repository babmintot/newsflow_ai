// src/hooks/useListState.ts
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { SortState } from '@/types';

/**
 * @param filterKeys список ключей фильтров (стабильная ссылка — объявляй КОНСТАНТОЙ вне компонента!)
 * @param defaultSort дефолтная сортировка (тоже константа вне компонента)
 */
export function useListState(
  filterKeys: readonly string[],
  defaultSort: SortState,
  defaultPerPage = 10,
) {
  const [searchParams, setSearchParams] = useSearchParams();

  // --- фильтры из URL ---
  const filters = useMemo(() => {
    const out: Record<string, string | undefined> = {};
    for (const key of filterKeys) {
      const v = searchParams.get(key);
      if (v) out[key] = v;
    }
    return out;
  }, [searchParams, filterKeys]);

  // --- сортировка из URL ---
  const sort = useMemo<SortState>(() => ({
    field: searchParams.get('sort_by') || defaultSort.field,
    order: (searchParams.get('sort_order') as 'asc' | 'desc') || defaultSort.order,
  }), [searchParams, defaultSort]);

  // --- пагинация из URL ---
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const perPage = Number(searchParams.get('per_page') || defaultPerPage);

  /** Записать изменения в URL. resetPage=true — сброс пагинации (п.1 задания) */
  const patch = useCallback(
    (mutator: (p: URLSearchParams) => void, resetPage = true) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          mutator(p);
          if (resetPage) p.delete('page');
          return p;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  /** Изменить/удалить один фильтр */
  const setFilter = useCallback(
    (key: string, value?: string) => {
      patch((p) => {
        if (!value) p.delete(key);
        else p.set(key, value);
      });
    },
    [patch],
  );

  /** Клик по заголовку колонки: та же колонка -> инверсия, другая -> asc */
  const toggleSort = useCallback(
    (field: string) => {
      patch((p) => {
        const curField = p.get('sort_by') || defaultSort.field;
        const curOrder = p.get('sort_order') || defaultSort.order;
        p.set('sort_by', field);
        p.set('sort_order', curField === field && curOrder === 'asc' ? 'desc' : 'asc');
      });
    },
    [patch, defaultSort],
  );

  /** Смена страницы — сброс НЕ делаем (это сама навигация) */
  const setPage = useCallback(
    (value: number) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (value <= 1) p.delete('page');
          else p.set('page', String(value));
          return p;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  /** Сброс всех фильтров (кнопка «Сбросить фильтры» / «Очистить все») */
  const resetFilters = useCallback(() => {
    patch((p) => filterKeys.forEach((k) => p.delete(k)));
  }, [patch, filterKeys]);

  return {
    filters,
    sort,
    page,
    perPage,
    setFilter,
    toggleSort,
    setPage,
    resetFilters,
    hasActiveFilters: Object.keys(filters).length > 0,
  };
}