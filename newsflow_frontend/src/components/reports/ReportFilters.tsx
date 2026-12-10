import { useState } from 'react';
import styles from './ReportFilters.module.css';

interface ReportFiltersProps {
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
}

export function ReportFilters({
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
}: ReportFiltersProps) {
  const [activeQuick, setActiveQuick] = useState<string | null>(null);

  const handleQuickFilter = (days: number | null, label: string) => {
    setActiveQuick(label);
    const today = new Date();
    if (days === null) {
      onDateFromChange('2020-01-01');
      onDateToChange(today.toISOString().split('T')[0]);
    } else {
      const from = new Date(today);
      from.setDate(from.getDate() - days);
      onDateFromChange(from.toISOString().split('T')[0]);
      onDateToChange(today.toISOString().split('T')[0]);
    }
  };

  return (
    <div className={styles.filters}>
      <div className={styles.dateGroup}>
        <label className={styles.label}>Период с:</label>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => {
            onDateFromChange(e.target.value);
            setActiveQuick(null);
          }}
          className={styles.input}
        />
      </div>

      <div className={styles.dateGroup}>
        <label className={styles.label}>Период по:</label>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => {
            onDateToChange(e.target.value);
            setActiveQuick(null);
          }}
          className={styles.input}
        />
      </div>

      <div className={styles.quickFilters}>
        <button
          onClick={() => handleQuickFilter(7, '7д')}
          className={`${styles.quickBtn} ${activeQuick === '7д' ? styles.active : ''}`}
        >
          7 дней
        </button>
        <button
          onClick={() => handleQuickFilter(30, '30д')}
          className={`${styles.quickBtn} ${activeQuick === '30д' ? styles.active : ''}`}
        >
          30 дней
        </button>
        <button
          onClick={() => handleQuickFilter(365, 'год')}
          className={`${styles.quickBtn} ${activeQuick === 'год' ? styles.active : ''}`}
        >
          Год
        </button>
        <button
          onClick={() => handleQuickFilter(null, 'всё')}
          className={`${styles.quickBtn} ${activeQuick === 'всё' ? styles.active : ''}`}
        >
          Всё время
        </button>
      </div>
    </div>
  );
}