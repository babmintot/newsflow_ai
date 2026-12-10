import { useState } from 'react';
import { reportsApi } from '@/api/reports';
import { downloadBlob } from '@/utils/download';
import styles from './Reports.module.css';

interface ExportButtonsProps {
  dateFrom: string;
  dateTo: string;
}

export function ExportButtons({ dateFrom, dateTo }: ExportButtonsProps) {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (key: string, fn: () => Promise<Blob>, file: string) => {
    try {
      setBusy(key);
      downloadBlob(await fn(), file);
    } catch {
      alert('Ошибка экспорта');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={styles.exportRow}>
      <button
        onClick={() =>
          run('csv', () => reportsApi.exportCategoryCSV(dateFrom, dateTo), 'articles_by_category.csv')
        }
        disabled={!!busy}
      >
        {busy === 'csv' ? 'Готовим…' : '📄 Экспорт в CSV'}
      </button>
      <button
        onClick={() =>
          run('xlsx', () => reportsApi.exportCategoryExcel(dateFrom, dateTo), 'articles_by_category.xlsx')
        }
        disabled={!!busy}
      >
        {busy === 'xlsx' ? 'Готовим…' : '📊 Экспорт в Excel'}
      </button>
      <button
        onClick={() => run('pdf', reportsApi.exportFullPDF, 'newsflow_report.pdf')}
        disabled={!!busy}
      >
        {busy === 'pdf' ? 'Генерация…' : '📥 Скачать PDF-отчёт'}
      </button>
    </div>
  );
}