import type { SortState } from '@/types/filters';

interface SortableHeaderProps {
  field: string;
  title: string;
  currentSort: SortState;
  onSort: (field: string) => void;
}

export function SortableHeader({ field, title, currentSort, onSort }: SortableHeaderProps) {
  const isActive = currentSort.field === field;
  const icon = isActive ? (currentSort.order === 'asc' ? '↑' : '↓') : '⇅';

  return (
    <div
      onClick={() => onSort(field)}
      style={{
        cursor: 'pointer',
        userSelect: 'none',
        padding: '12px 8px',
        borderBottom: '2px solid #e0e0e0',
        backgroundColor: isActive ? '#f5f5f5' : 'transparent',
        transition: 'background-color 0.2s',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        width: '100%',
      }}
      onMouseEnter={(e) => {
        if (!isActive) e.currentTarget.style.backgroundColor = '#fafafa';
      }}
      onMouseLeave={(e) => {
        if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <span>{title}</span>
      <span style={{ color: isActive ? '#1976d2' : '#999' }}>{icon}</span>
    </div>
  );
}