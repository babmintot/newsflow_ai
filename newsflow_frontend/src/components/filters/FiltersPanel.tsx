// src/components/filters/FiltersPanel.tsx
import { useEffect, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';

export type FilterField =
  | { key: string; type: 'search'; label: string; placeholder?: string }
  | { key: string; type: 'select'; label: string; options: { value: string; label: string }[] }
  | { key: string; type: 'date'; label: string };

interface Props {
  fields: FilterField[];
  values: Record<string, string | undefined>;
  onChange: (key: string, value?: string) => void;
  onReset: () => void;
}

export function FiltersPanel({ fields, values, onChange, onReset }: Props) {
  return (
    <div className="filters-panel">
      {fields.map((f) => {
        if (f.type === 'search') {
          return <SearchField key={f.key} field={f} value={values[f.key]} onChange={onChange} />;
        }
        if (f.type === 'select') {
          return (
            <label key={f.key} className="filter-field">
              <span>{f.label}</span>
              <select
                value={values[f.key] ?? ''}
                onChange={(e) => onChange(f.key, e.target.value || undefined)}
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          );
        }
        // date
        return (
          <label key={f.key} className="filter-field">
            <span>{f.label}</span>
            <input
              type="date"
              value={values[f.key] ?? ''}
              onChange={(e) => onChange(f.key, e.target.value || undefined)}
            />
          </label>
        );
      })}

      <button type="button" className="btn btn-secondary" onClick={onReset}>
        Сбросить фильтры
      </button>
    </div>
  );
}

/** Поиск с debounce 500ms. Отправляем на сервер только пустое значение или строку >= 2 символов (backend min_length=2) */
function SearchField({
  field,
  value,
  onChange,
}: {
  field: Extract<FilterField, { type: 'search' }>;
  value: string | undefined;
  onChange: Props['onChange'];
}) {
  const [local, setLocal] = useState(value ?? '');
  const debounced = useDebounce(local, 500);

  // синхронизация с URL (при смене query-параметра кнопками «назад/вперёд» браузера)
useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  setLocal(value ?? '');
}, [value]);

  // пишем в URL только когда значение «валидное»
  useEffect(() => {
    if (debounced !== '' && debounced.length < 2) return;
    if ((value ?? '') === debounced) return;
    onChange(field.key, debounced || undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <label className="filter-field">
      <span>{field.label}</span>
      <input
        type="text"
        placeholder={field.placeholder}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
      />
    </label>
  );
}