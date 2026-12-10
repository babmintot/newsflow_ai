import styles from './KPICard.module.css';

interface KPICardProps {
  title: string;
  value: string | number;
  icon?: string;
}

export function KPICard({ title, value, icon }: KPICardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.head}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <span className={styles.title}>{title}</span>
      </div>
      <div className={styles.value}>{value}</div>
    </div>
  );
}