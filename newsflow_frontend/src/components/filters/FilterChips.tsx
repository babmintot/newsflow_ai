// src/components/filters/FilterChips.tsx
interface Props {
  filters: Record<string, string | undefined>;
  labels: Record<string, string>; // key -> человекочитаемое имя
  onRemove: (key: string) => void;
  onResetAll: () => void;
}

export function FilterChips({ filters, labels, onRemove, onResetAll }: Props) {
  const entries = Object.entries(filters).filter(([, v]) => v !== undefined && v !== '');
  if (entries.length === 0) return null;

  return (
    <div className="active-filters">
      {entries.map(([key, value]) => (
        <span key={key} className="chip">
          <span>{labels[key] ?? key}: {value}</span>
          <button type="button" className="chip-remove" onClick={() => onRemove(key)} aria-label={`Убрать ${key}`}>
            ×
          </button>
        </span>
      ))}
      <button type="button" className="btn btn-text" onClick={onResetAll}>
        Очистить все
      </button>
    </div>
  );
}