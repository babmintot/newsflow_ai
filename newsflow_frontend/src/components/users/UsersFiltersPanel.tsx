import React from 'react';
import type { UserFilters } from '@/types/filters';
import { USER_ROLES } from '@/types/filters';
import { Button } from '@/components/ui/Button';

interface UsersFiltersPanelProps {
  filters: UserFilters;
  onChange: (filters: UserFilters) => void;
}

export function UsersFiltersPanel({ filters, onChange }: UsersFiltersPanelProps) {
  const updateFilter = (key: keyof UserFilters, value: string | boolean | undefined) => {
    onChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '24px',
        padding: '20px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        alignItems: 'flex-end',
      }}
    >
      <div style={{ flex: '1', minWidth: '200px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Поиск
        </label>
        <input
          type="text"
          placeholder="Имя пользователя или email..."
          value={filters.search || ''}
          onChange={(e) => updateFilter('search', e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
      </div>

      <div style={{ minWidth: '150px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Роль
        </label>
        <select
          value={filters.role || ''}
          onChange={(e) => updateFilter('role', e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
            backgroundColor: 'white',
          }}
        >
          <option value="">Все</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div style={{ minWidth: '150px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Создано после
        </label>
        <input
          type="date"
          value={filters.created_after || ''}
          onChange={(e) => updateFilter('created_after', e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
      </div>

      <div style={{ minWidth: '150px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Создано до
        </label>
        <input
          type="date"
          value={filters.created_before || ''}
          onChange={(e) => updateFilter('created_before', e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
      </div>

      <Button variant="secondary" onClick={() => onChange({})}>
        Сбросить все
      </Button>
    </div>
  );
}