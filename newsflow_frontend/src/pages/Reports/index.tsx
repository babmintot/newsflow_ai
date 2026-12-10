import { useState, useEffect } from 'react';
import { reportsApi } from '@/api/reports';
import type { CategoryStat, SourceStat } from '@/api/reports';
import { ReportFilters } from '@/components/reports/ReportFilters';
import { ExportButtons } from './ExportButtons';
import { Loader } from '@/components/common/Loader';
import { EmptyState } from '@/components/common/EmptyState';
import { fmtNum } from '@/utils/format';
import styles from './Reports.module.css';

export function Reports() {
  const [cats, setCats] = useState<CategoryStat[]>([]);
  const [sources, setSources] = useState<SourceStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      reportsApi.getArticlesByCategory(dateFrom, dateTo),
      reportsApi.getTopSources(10, dateFrom, dateTo),
    ])
      .then(([c, s]) => {
        if (!cancelled) {
          setCats(c);
          setSources(s);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Ошибка загрузки отчёта. Проверьте подключение к серверу.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dateFrom, dateTo]);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className={styles.center}>
        <p>{error}</p>
        <button onClick={() => setDateFrom((v) => v)}>Повторить</button>
      </div>
    );
  }

  const renderTable = (
    rows: Record<string, string | number>[],
    cols: { key: string; title: string }[]
  ) =>
    rows.length === 0 ? (
      <EmptyState
        icon="📭"
        title="Нет данных за выбранный период"
        description="Попробуйте расширить диапазон дат или сбросить фильтры"
        onReset={() => {
          const d = new Date();
          d.setDate(d.getDate() - 30);
          setDateFrom(d.toISOString().split('T')[0]);
          setDateTo(new Date().toISOString().split('T')[0]);
        }}
      />
    ) : (
      <table className={styles.table}>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key}>{c.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {cols.map((c) => {
                const value = r[c.key];
                return (
                  <td key={c.key}>
                    {typeof value === 'number' ? fmtNum(value) : String(value ?? '')}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );

  return (
    <div className={styles.page}>
      <h1>Аналитические отчёты</h1>

      <ReportFilters
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
      />

      <ExportButtons dateFrom={dateFrom} dateTo={dateTo} />

      <section className={styles.block}>
        <h2>Статьи по категориям</h2>
        <p className={styles.periodInfo}>
          Период: {new Date(dateFrom).toLocaleDateString('ru-RU')} — {new Date(dateTo).toLocaleDateString('ru-RU')}
        </p>
        {renderTable(
          cats as unknown as Record<string, string | number>[],
          [
            { key: 'category', title: 'Категория' },
            { key: 'count', title: 'Количество' },
          ]
        )}
      </section>

      <section className={styles.block}>
        <h2>Топ источников</h2>
        {renderTable(
          sources as unknown as Record<string, string | number>[],
          [
            { key: 'source', title: 'Источник' },
            { key: 'article_count', title: 'Статей' },
          ]
        )}
      </section>
    </div>
  );
}