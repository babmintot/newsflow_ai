import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usersApi } from '@/api/users';
import { useDebounce } from '@/hooks/useDebounce';
import { UsersFiltersPanel } from '@/components/users/UsersFiltersPanel';
import { ActiveFilters } from '@/components/common/ActiveFilters';
import { SortableHeader } from '@/components/common/SortableHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/TableSkeleton';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/common/Loader';
import { useNotification } from '@/components/common/useNotification';
import { handleApiError } from '@/utils/apiErrorHandler';
import type { User } from '@/types/user';
import type { PaginatedResponse } from '@/types/common';
import type { UserFilters, SortState } from '@/types/filters';

export function UsersList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const showNotification = useNotification(); // ✅ без деструктуризации
  const perPage = 10;

  // Инициализация состояния из URL
  const [filters, setFilters] = useState<UserFilters>(() => ({
    search: searchParams.get('search') || undefined,
    role: searchParams.get('role') || undefined,
    created_after: searchParams.get('created_after') || undefined,
    created_before: searchParams.get('created_before') || undefined,
  }));

  const [sort, setSort] = useState<SortState>(() => ({
    field: searchParams.get('sort_by') || 'created_at',
    order: (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc',
  }));

  const [page, setPage] = useState<number>(() => {
    const pageParam = searchParams.get('page');
    return pageParam ? parseInt(pageParam, 10) : 1;
  });

  const [data, setData] = useState<PaginatedResponse<User> | null>(null);
  const [loading, setLoading] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 500);

  // Синхронизация состояния с URL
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

  // Загрузка данных
  useEffect(() => { // ✅ исправлено: было (()0
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const result = await usersApi.getAll({
          page,
          per_page: perPage,
          sort_by: sort.field,
          sort_order: sort.order,
          search: debouncedSearch,
          role: filters.role,
          created_after: filters.created_after,
          created_before: filters.created_before,
        });
        if (isMounted) setData(result);
      } catch (err) {
        if (isMounted) showNotification(handleApiError(err), 'error');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [page, sort, debouncedSearch, filters, showNotification]);

  // Обработчики с обязательным сбросом страницы на 1
  const handleSort = (field: string) => {
    setSort((prev) => ({
      field,
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const handleRemoveFilter = (key: string) => {
  setFilters((prev) => {
    const next = { ...prev };
    delete (next as Record<string, unknown>)[key]; // приводим для динамического delete
    return next;
  });
  setPage(1);
};

  const handleClearAll = () => {
    setFilters({});
    setPage(1);
  };

  // Рендеринг
  if (loading && !data) {
    return (
      <div
        style={{
          padding: '24px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '200px',
        }}
      >
        <Loader />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ marginBottom: '24px' }}>Пользователи</h1>

      <UsersFiltersPanel filters={filters} onChange={setFilters} />

      <ActiveFilters
        filters={filters}
        onRemove={handleRemoveFilter}
        onClearAll={handleClearAll}
      />

      {loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : data && data.items.length > 0 ? (
        <>
          <Table<User>
            columns={[
              {
                key: 'username',
                title: (
                  <SortableHeader
                    field="username"
                    title="Имя"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
              },
              {
                key: 'email',
                title: (
                  <SortableHeader
                    field="email"
                    title="Email"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
              },
              {
                key: 'role',
                title: (
                  <SortableHeader
                    field="role"
                    title="Роль"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
              },
              {
                key: 'created_at',
                title: (
                  <SortableHeader
                    field="created_at"
                    title="Дата регистрации"
                    currentSort={sort}
                    onSort={handleSort}
                  />
                ),
                render: (value) =>
                  value ? new Date(value as string).toLocaleDateString('ru-RU') : '—',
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
          title="Пользователи не найдены"
          description="Попробуйте изменить параметры фильтрации или сбросить фильтры"
          onReset={handleClearAll}
          icon="👥"
        />
      )}
    </div>
  );
}