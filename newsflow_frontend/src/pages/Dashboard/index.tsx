import { useState, useEffect } from 'react';
import { reportsApi } from '@/api/reports';
import type { KPISummary, CategoryStat, RoleStat, ActivityStat, SourceStat } from '@/api/reports';
import { KPICard } from './KPICard';
import { CategoryChart } from './CategoryChart';
import { RoleChart } from './RoleChart';
import { ActivityChart } from './ActivityChart';
import { TopSourcesChart } from './TopSourcesChart';
import { Loader } from '@/components/common/Loader';
import { EmptyState } from '@/components/common/EmptyState';
import { fmtNum, fmtWeight } from '@/utils/format';
import styles from './Dashboard.module.css';

export function Dashboard() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [kpi, setKpi] = useState<KPISummary | null>(null);
  const [cats, setCats] = useState<CategoryStat[]>([]);
  const [roles, setRoles] = useState<RoleStat[]>([]);
  const [activity, setActivity] = useState<ActivityStat[]>([]);
  const [topSources, setTopSources] = useState<SourceStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    Promise.all([
      reportsApi.getKPI(period),
      reportsApi.getArticlesByCategory(),
      reportsApi.getUsersByRole(),
      reportsApi.getActivityByDate(period),
      reportsApi.getTopSources(5),
    ])
      .then(([k, c, r, a, s]) => {
        if (!cancelled) {
          setKpi(k);
          setCats(c);
          setRoles(r);
          setActivity(a);
          setTopSources(s);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Ошибка загрузки дашборда. Проверьте подключение к серверу.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [period]);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className={styles.center}>
        <p>{error}</p>
        <button onClick={() => setPeriod((p) => p)}>Повторить</button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1>Дашборд NewsFlow AI</h1>

      <div className={styles.periodRow}>
        {(['week', 'month', 'year'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={period === p ? styles.active : ''}
          >
            {p === 'week' ? 'Неделя' : p === 'month' ? 'Месяц' : 'Год'}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        <KPICard title="Статей" value={fmtNum(kpi?.total_articles ?? 0)} icon="📰" />
        <KPICard title="Активных источников" value={fmtNum(kpi?.active_sources ?? 0)} icon="📡" />
        <KPICard title="Взаимодействий за период" value={fmtNum(kpi?.interactions_period ?? 0)} icon="👥" />
        <KPICard title="Средний вес интересов" value={fmtWeight(kpi?.avg_interest_weight ?? 0)} icon="📊" />
      </div>

      <section className={styles.block}>
        <h2>Статьи по категориям</h2>
        {cats.length === 0 ? (
          <EmptyState icon="📭" title="Нет данных по категориям" description="Статьи ещё не добавлены в систему" />
        ) : (
          <CategoryChart data={cats} />
        )}
      </section>

      <section className={styles.block}>
        <h2>Топ источников</h2>
        {topSources.length === 0 ? (
          <EmptyState icon="📡" title="Нет данных по источникам" description="Источники ещё не публиковали статьи" />
        ) : (
          <TopSourcesChart data={topSources} />
        )}
      </section>

      <section className={styles.block}>
        <h2>Пользователи по ролям</h2>
        {roles.length === 0 ? (
          <EmptyState icon="👥" title="Нет данных по ролям" description="Пользователи ещё не зарегистрированы" />
        ) : (
          <RoleChart data={roles} />
        )}
      </section>

      <section className={styles.block}>
        <h2>Активность по датам</h2>
        {activity.length === 0 ? (
          <EmptyState icon="📈" title="Нет данных об активности" description="За выбранный период активности не зафиксировано" />
        ) : (
          <ActivityChart data={activity} />
        )}
      </section>
    </div>
  );
}