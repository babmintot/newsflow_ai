import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { CategoryStat } from '@/api/reports';

interface Props {
  data: CategoryStat[];
}

export function CategoryChart({ data }: Props) {
  if (!data.length) {
    return (
      <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
        Нет данных по категориям
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="category" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="count" fill="#2e86c1" name="Статей" />
      </BarChart>
    </ResponsiveContainer>
  );
}