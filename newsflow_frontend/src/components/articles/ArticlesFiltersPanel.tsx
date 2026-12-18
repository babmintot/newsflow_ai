import React from 'react';
import type { ArticleFilters } from '@/types/filters';
import { ARTICLE_CATEGORIES } from '@/types/filters';
import { Button } from '@/components/ui/Button';

interface ArticlesFiltersPanelProps {
  filters: ArticleFilters;
  onChange: (filters: ArticleFilters) => void;
  sources: { id: string; name: string }[];
}

export function ArticlesFiltersPanel({ filters, onChange, sources }: ArticlesFiltersPanelProps) {
  const updateFilter = (key: keyof ArticleFilters, value: string | boolean | undefined) => {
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
      {/* Поиск */}
      <div style={{ flex: '1', minWidth: '200px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Поиск
        </label>
        <input
          type="text"
          placeholder="Заголовок или текст статьи..."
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

      {/* Категория */}
      <div style={{ minWidth: '150px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Категория
        </label>
        <select
          value={filters.category || ''}
          onChange={(e) => updateFilter('category', e.target.value)}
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
          {ARTICLE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Статус */}
      <div style={{ minWidth: '150px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Статус
        </label>
        <select
          value={filters.is_blocked === undefined ? '' : String(filters.is_blocked)}
          onChange={(e) => updateFilter('is_blocked', e.target.value === '' ? undefined : e.target.value === 'true')}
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
          <option value="false">Активные</option>
          <option value="true">Заблокированные</option>
        </select>
      </div>

      {/* Источник */}
      {sources.length > 0 && (
        <div style={{ minWidth: '150px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
            Источник
          </label>
          <select
            value={filters.source_id || ''}
            onChange={(e) => updateFilter('source_id', e.target.value)}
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
            {sources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Дата от */}
      <div style={{ minWidth: '150px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Опубликовано после
        </label>
        <input
          type="date"
          value={filters.published_after || ''}
          onChange={(e) => updateFilter('published_after', e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
      </div>

      {/* Дата до */}
      <div style={{ minWidth: '150px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>
          Опубликовано до
        </label>
        <input
          type="date"
          value={filters.published_before || ''}
          onChange={(e) => updateFilter('published_before', e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
      </div>

      {/* Кнопка сброса */}
      <Button variant="secondary" onClick={() => onChange({})}>
        Сбросить все
      </Button>
    </div>
  );
}