// src/components/ui/SortableHeader.tsx
import type { SortState } from '@/types';

interface Props {
  field: string;
  title: string;
  sort: SortState;
  onSort: (field: string) => void;
}

export function SortableHeader({ field, title, sort, onSort }: Props) {
  const isActive = sort.field === field;
  const icon = isActive ? (sort.order === 'asc' ? '↑' : '↓') : '⇅';

  return (
    <th className="sortable" onClick={() => onSort(field)}>
      {title} <span className="sort-icon">{icon}</span>
    </th>
  );
}