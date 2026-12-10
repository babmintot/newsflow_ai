import type { UserFilters } from '@/types/filters';
import { Button } from '@/components/ui/Button';
import styles from './UsersFiltersPanel.module.css';

interface Props {
  filters: UserFilters;
  onChange: (next: UserFilters) => void;
}

export function UsersFiltersPanel({ filters, onChange }: Props) {
  return (
    <div className={styles.panel}>
      {/* Поиск (текст) */}
      <input
        type="text"
        placeholder="Поиск по имени или email..."
        value={filters.search ?? ''}
        onChange={(e) =>
          onChange({ ...filters, search: e.target.value || undefined })
        }
      />

      {/* Select по роли */}
      <select
        value={filters.role ?? ''}
        onChange={(e) =>
          onChange({ ...filters, role: e.target.value || undefined })
        }
      >
        <option value="">Все роли</option>
        <option value="reader">Reader</option>
        <option value="admin">Admin</option>
        <option value="analyst">Analyst</option>
      </select>

      {/* Кнопка сброса */}
      <Button variant="secondary" onClick={() => onChange({})}>
        Сбросить фильтры
      </Button>
    </div>
  );
}