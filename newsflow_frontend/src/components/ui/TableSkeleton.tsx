// src/components/ui/TableSkeleton.tsx
interface Props {
  rows?: number;
  cols?: number;
}

export function TableSkeleton({ rows = 5, cols = 5 }: Props) {
  return (
    <table className="data-table">
      <tbody>
        {Array.from({ length: rows }).map((_, i) => (
          <tr key={i}>
            {Array.from({ length: cols }).map((_, j) => (
              <td key={j}>
                <div className="skeleton-cell" style={{ width: `${55 + ((i + j) % 4) * 12}%` }} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}