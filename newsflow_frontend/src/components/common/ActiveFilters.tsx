import { FILTER_LABELS } from '@/types/filters';

interface ActiveFiltersProps {
  filters: Record<string, unknown>;
  onRemove: (key: string) => void;
  onClearAll: () => void;
}

export function ActiveFilters({ filters, onRemove, onClearAll }: ActiveFiltersProps) {
  const activeFilters = Object.entries(filters).filter(
    ([, value]) => value !== undefined && value !== ''
  );

  if (activeFilters.length === 0) return null;

  const formatValue = (key: string, value: unknown): string => {
    if (key === 'is_blocked') return value ? 'Заблокированные' : 'Активные';
    if (key === 'is_active') return value ? 'Да' : 'Нет';
    return String(value);
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
      {activeFilters.map(([key, value]) => (
        <div
          key={key}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            backgroundColor: '#e3f2fd',
            borderRadius: '16px',
            fontSize: '14px',
            color: '#1565c0',
          }}
        >
          <span>
            <strong>{FILTER_LABELS[key] || key}:</strong> {formatValue(key, value)}
          </span>
          <button
            onClick={() => onRemove(key)}
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontSize: '16px',
              color: '#1565c0',
              padding: '0',
              lineHeight: '1',
            }}
            aria-label={`Удалить фильтр ${key}`}
          >
            ×
          </button>
        </div>
      ))}
      <button
        onClick={onClearAll}
        style={{
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          fontSize: '14px',
          color: '#1565c0',
          textDecoration: 'underline',
          padding: '6px 12px',
        }}
      >
        Очистить все
      </button>
    </div>
  );
}