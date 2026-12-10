import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { ActivityStat } from '@/api/reports';
import { fmtDate } from '@/utils/format';

interface Props {
  data: ActivityStat[];
}

export function ActivityChart({ data }: Props) {
  if (!data.length) {
    return (
      <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
        Нет данных об активности за период
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="period" tickFormatter={fmtDate} />
        <YAxis allowDecimals={false} />
        <Tooltip
          labelFormatter={(label) => fmtDate(String(label))}
        />
        <Line
          type="monotone"
          dataKey="count"
          stroke="#10b981"
          strokeWidth={2}
          name="Активность"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}