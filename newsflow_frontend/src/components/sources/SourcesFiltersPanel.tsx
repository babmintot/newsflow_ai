import React from 'react';
import type { SourceFilters } from '@/types/filters';
import { Button } from '@/components/ui/Button';

interface SourcesFiltersPanelProps {
  filters: SourceFilters;
  onChange: (filters: SourceFilters) => void;
}

export function SourcesFiltersPanel({ filters, onChange }: SourcesFiltersPanelProps) {
  const updateFilter = (key: keyof SourceFilters, value: string | boolean | undefined) => {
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
          placeholder="Название источника..."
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
          Статус
        </label>
        <select
          value={filters.is_active === undefined ? '' : String(filters.is_active)}
          onChange={(e) => updateFilter('is_active', e.target.value === '' ? undefined : e.target.value === 'true')}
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
          <option value="true">Активные</option>
          <option value="false">Неактивные</option>
        </select>
      </div>

      <Button variant="secondary" onClick={() => onChange({})}>
        Сбросить все
      </Button>
    </div>
  );
}