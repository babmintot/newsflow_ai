import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: 'small' | 'medium' | 'large';
  label?: string;
}

export function Spinner({ size = 'medium', label = 'Загрузка данных…' }: SpinnerProps) {
  return (
    <div className={`${styles.wrapper} ${styles[size]}`}>
      <div className={styles.spinner}></div>
      {label && <p className={styles.label}>{label}</p>}
    </div>
  );
}