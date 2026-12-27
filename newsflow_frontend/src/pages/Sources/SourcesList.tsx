import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom'; // ← ПР-13: добавлен Link
import { sourcesApi } from '@/api/news_sources';
import { useDebounce } from '@/hooks/useDebounce';
import { SourcesFiltersPanel } from '@/components/sources/SourcesFiltersPanel';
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
import type { NewsSource } from '@/types/news_source';
import type { PaginatedResponse } from '@/types/common';
import type { SourceFilters } from '@/types/filters';
import type { SortState } from '@/types';

export function SourcesList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const showNotification = useNotification();
  const { hasRole } = useAuth(); // ← ПР-13: получаем hasRole
  const perPage = 10;

  const [filters, setFilters] = useState<SourceFilters>(() => ({
    search: searchParams.get('search') || undefined,
    is_active: searchParams.has('is_active') ? searchParams.get('is_active') === 'true' : undefined,
  }));

  const [sort, setSort] = useState<SortState>(() => ({
    field: searchParams.get('sort_by') || 'created_at',
    order: (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc',
  }));

  const [page, setPage] = useState(() => {
    const pageParam = searchParams.get('page');
    return pageParam ? parseInt(pageParam, 10) : 1;
  });

  const [data, setData] = useState<PaginatedResponse<NewsSource> | null>(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null); // ← ПР-13

  const debouncedSearch = useDebounce(filters.search, 500);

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

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await sourcesApi.getAll({
        page,
        per_page: perPage,
        sort_by: sort.field,
        sort_order: sort.order,
        search: debouncedSearch,
        is_active: filters.is_active,
      });
      setData(result);
    } catch (err) {
      showNotification(handleApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, sort, debouncedSearch, filters, showNotification]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSort = (field: string) => {
    setSort((prev: SortState) => ({
      field,
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const handleFilterChange = (newFilters: SourceFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) => {
      const next = { ...prev };
      delete (next as Record<string, unknown>)[key];
      return next;
    });
    setPage(1);
  };

  const handleClearAll = () => {
    setFilters({});
    setPage(1);
  };

  // ← ПР-13: Обработчик удаления источника
  const handleDelete = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот источник?')) return;

    try {
      setDeletingId(id);
      await sourcesApi.delete(id);
      showNotification('Источник удалён', 'success');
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
      {/* ← ПР-13: Заголовок + кнопка "Добавить" (только для admin) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>Источники новостей</h1>
        {hasRole('admin') && (
          <Link to="/sources/new">
            <Button>➕ Добавить источник</Button>
          </Link>
        )}
      </div>

      <SourcesFiltersPanel
        filters={filters}
        onChange={handleFilterChange}
      />

      <ActiveFilters
        filters={filters}
        onRemove={handleRemoveFilter}
        onClearAll={handleClearAll}
      />

      {loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : data && data.items.length > 0 ? (
        <>
          <Table<NewsSource>
            columns={[
              {
                key: 'name',
                title: (
                  <SortableHeader
                    field="name"
                    title="Название"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
              },
              {
                key: 'url',
                title: (
                  <SortableHeader
                    field="url"
                    title="URL"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
                render: (value) => (
                  <a href={value as string} target="_blank" rel="noopener noreferrer">
                    {value}
                  </a>
                ),
              },
              {
                key: 'is_active',
                title: (
                  <SortableHeader
                    field="is_active"
                    title="Статус"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
                render: (value) => (
                  <span style={{ color: value ? '#388e3c' : '#d32f2f' }}>
                    {value ? '✅ Активен' : '❌ Неактивен'}
                  </span>
                ),
              },
              {
                key: 'created_at',
                title: (
                  <SortableHeader
                    field="created_at"
                    title="Дата создания"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
                render: (value) => (value ? new Date(value as string).toLocaleDateString('ru-RU') : '—'),
              },
              // ← ПР-13: Колонка "Действия" (только для admin)
              {
  key: 'id',  // ← было 'actions'
  title: 'Действия',
  render: (_value: unknown, row: NewsSource) =>
    hasRole('admin') ? (
      <div style={{ display: 'flex', gap: '8px' }}>
        <Link to={`/sources/${row.id}/edit`}>
          <Button variant="secondary" size="sm">✏️</Button>
        </Link>
        <Button variant="danger" size="sm" onClick={() => handleDelete(row.id)}>
          {deletingId === row.id ? '...' : '🗑'}
        </Button>
      </div>
    ) : null,
},
            ]}
            data={data.items}
          />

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
          title="Источники не найдены"
          description="Попробуйте изменить параметры фильтрации или сбросить фильтры"
          onReset={handleClearAll}
          icon="📰"
        />
      )}
    </div>
  );
}