import React from 'react';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 4 }: TableSkeletonProps) {
  return (
    <div style={{ padding: '16px' }}>
      <style>{`
        @keyframes pulse {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .skeleton-cell {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: pulse 1.5s infinite;
          border-radius: 4px;
          height: 20px;
        }
      `}</style>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {[...Array(rows)].map((_, rowIndex) => (
            <tr key={rowIndex} style={{ borderBottom: '1px solid #e0e0e0' }}>
              {[...Array(columns)].map((_, colIndex) => (
                <td key={colIndex} style={{ padding: '12px 8px' }}>
                  <div className="skeleton-cell" style={{ width: `${60 + Math.random() * 40}%` }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}