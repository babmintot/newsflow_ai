import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { SourceStat } from '@/api/reports';

const COLORS = ['#1F4E79', '#2e86c1', '#10b981', '#f59e0b', '#ef4444'];

interface Props {
  data: SourceStat[];
}

export function TopSourcesChart({ data }: Props) {
  if (!data.length) {
    return (
      <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
        Нет данных по источникам
      </p>
    );
  }

  // Берём топ-5
  const top5 = data.slice(0, 5);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={top5} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="source"
          width={120}
          tick={{ fontSize: 12 }}
        />
        <Tooltip
        formatter={(value) => [`${value} статей`, 'Публикаций']}
        cursor={{ fill: 'rgba(31, 78, 121, 0.08)' }}
        />
        <Bar dataKey="article_count" radius={[0, 4, 4, 0]}>
          {top5.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}