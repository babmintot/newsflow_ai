import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { articlesApi } from '@/api/news_articles';
import { sourcesApi } from '@/api/news_sources';
import { useDebounce } from '@/hooks/useDebounce';
import { ArticlesFiltersPanel } from '@/components/articles/ArticlesFiltersPanel';
import { ActiveFilters } from '@/components/common/ActiveFilters';
import { SortableHeader } from '@/components/common/SortableHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/TableSkeleton';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/common/Loader';
import { useNotification } from '@/components/common/useNotification';
import { handleApiError } from '@/utils/apiErrorHandler';
import { useAuth } from '@/contexts/AuthContext'; // ← ПР-13: импорт useAuth
import type { NewsArticle } from '@/types/news_article';
import type { NewsSource } from '@/types/news_source';
import type { PaginatedResponse } from '@/types/common';
import type { ArticleFilters } from '@/types/filters';
import type { SortState } from '@/types';

export function ArticlesList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const showNotification = useNotification();
  const { hasRole } = useAuth(); // ← ПР-13: получаем hasRole
  const perPage = 10;

  const [filters, setFilters] = useState<ArticleFilters>(() => ({
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    is_blocked: searchParams.has('is_blocked') ? searchParams.get('is_blocked') === 'true' : undefined,
    source_id: searchParams.get('source_id') || undefined,
    published_after: searchParams.get('published_after') || undefined,
    published_before: searchParams.get('published_before') || undefined,
  }));

  const [sort, setSort] = useState<SortState>(() => ({
    field: searchParams.get('sort_by') || 'published_at',
    order: (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc',
  }));

  const [page, setPage] = useState(() => {
    const pageParam = searchParams.get('page');
    return pageParam ? parseInt(pageParam, 10) : 1;
  });

  const [data, setData] = useState<PaginatedResponse<NewsArticle> | null>(null);
  const [sources, setSources] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(filters.search, 500);

  // Синхронизация фильтров с URL
  useEffect(() => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.set(key, String(value));
      }
    });

    params.set('sort_by', sort.field);
    params.set('sort_order', sort.order);
    
    if (page > 1) {
      params.set('page', String(page));
    }

    setSearchParams(params, { replace: true });
  }, [filters, sort, page, setSearchParams]);

  // Загрузка списка источников
  useEffect(() => {
    const loadSources = async () => {
      try {
        const result = await sourcesApi.getAll({ page: 1, per_page: 100 });
        setSources(result.items.map((s: NewsSource) => ({ id: s.id, name: s.name })));
      } catch (err) {
        console.error('Ошибка загрузки источников:', err);
      }
    };
    loadSources();
  }, []);

  // Загрузка данных
  const loadData = useCallback(async () => {
    try {
     const result = await articlesApi.getAll({
        page,
        per_page: perPage,
        sort_by: sort.field,
        sort_order: sort.order,
        search: debouncedSearch,
        category: filters.category,
         is_blocked: filters.is_blocked,
        source_id: filters.source_id,
        published_after: filters.published_after,
        published_before: filters.published_before,
     });
     setData(result);
   } catch (err) {
     showNotification(handleApiError(err), 'error');
    } finally {
     setLoading(false);
    }
  }, [page, sort, debouncedSearch, filters, showNotification]);

  useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  loadData();
}, [loadData]);

  // Обработчик сортировки
  const handleSort = (field: string) => {
    setLoading(true);
    setSort((prev: SortState) => ({
      field,
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const handleFilterChange = (newFilters: ArticleFilters) => {
    setLoading(true);
    setFilters(newFilters);
    setPage(1);
  };

  const handleRemoveFilter = (key: string) => {
    setLoading(true);
    setFilters((prev) => {
      const next = { ...prev };
      delete (next as Record<string, unknown>)[key];
      return next;
    });
    setPage(1);
  };

  const handleClearAll = () => {
    setLoading(true);
    setFilters({});
    setPage(1);
  };

  // Обработчик удаления статьи
  const handleDelete = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту статью?')) return;
    
    try {
      setDeletingId(id);
      await articlesApi.delete(id);
      showNotification('Статья удалена', 'success');
      await loadData();
    } catch (err) {
      showNotification(handleApiError(err), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading && !data) {
    return <Loader />;
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* ← ПР-13: Кнопка "Добавить статью" только для admin */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>Статьи</h1>
        {hasRole('admin') && (
          <Link to="/articles/new">
            <Button>➕ Добавить статью</Button>
          </Link>
        )}
      </div>

      {/* Панель фильтров */}
      <ArticlesFiltersPanel
        filters={filters}
        onChange={handleFilterChange}
        sources={sources}
      />

      {/* Активные фильтры (chips) */}
      <ActiveFilters
        filters={filters}
        onRemove={handleRemoveFilter}
        onClearAll={handleClearAll}
      />

      {/* Контент */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : data && data.items.length > 0 ? (
        <>
          <Table<NewsArticle>
            columns={[
              {
                key: 'title',
                title: (
                  <SortableHeader
                    field="title"
                    title="Заголовок"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
                // ← ПР-13: Ссылка на редактирование только для admin
                render: (value, row) =>
                  hasRole('admin') ? (
                    <Link to={`/articles/${row.id}/edit`} style={{ color: '#1976d2', textDecoration: 'none' }}>
                      {value}
                    </Link>
                  ) : (
                    <span>{value}</span>
                  ),
              },
              {
                key: 'category',
                title: (
                  <SortableHeader
                    field="category"
                    title="Категория"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
              },
              {
                key: 'source_id',
                title: 'Источник',
                render: (value) => {
                  const source = sources.find((s) => s.id === value);
                  return source?.name || '—';
                },
              },
              {
                key: 'published_at',
                title: (
                  <SortableHeader
                    field="published_at"
                    title="Опубликовано"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
                render: (value) => (value ? new Date(value as string).toLocaleDateString('ru-RU') : '—'),
              },
              {
                key: 'is_blocked',
                title: (
                  <SortableHeader
                    field="is_blocked"
                    title="Статус"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
                render: (value) => (
                  <span style={{ color: value ? '#d32f2f' : '#388e3c' }}>
                    {value ? '🚫 Заблокирована' : '✅ Активна'}
                  </span>
                ),
              },
              // ← ПР-13: Колонка "Действия" только для admin
              {
  key: 'id',  // ← уже правильно в твоём текущем коде
  title: 'Действия',
  render: (id, row) =>
    hasRole('admin') ? (
      <div style={{ display: 'flex', gap: '8px' }}>
        <Link to={`/articles/${row.id}/edit`}>
          <Button variant="secondary" size="sm">✏️</Button>
        </Link>
        <Button variant="danger" size="sm" onClick={() => handleDelete(id as string)}
          disabled={deletingId === id}>
          {deletingId === id ? '...' : '🗑'}
        </Button>
      </div>
    ) : null,
},
            ]}
            data={data.items}
          />

          {/* Пагинация */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '16px',
              marginTop: '24px',
              padding: '16px',
            }}
          >
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
            >
              ← Назад
            </Button>
            <span>
              Страница {page} из {data.total_pages} (всего: {data.total})
            </span>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= data.total_pages || loading}
            >
              Вперёд →
            </Button>
          </div>
        </>
      ) : (
        <EmptyState
          title="Статьи не найдены"
          description="Попробуйте изменить параметры фильтрации или сбросить фильтры"
          onReset={handleClearAll}
          icon="📭"
        />
      )}
    </div>
  );
}