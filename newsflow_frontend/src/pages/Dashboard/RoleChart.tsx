import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { RoleStat } from '@/api/reports';

const COLORS = ['#2e86c1', '#1F4E79', '#10b981', '#f59e0b'];

interface Props {
  data: RoleStat[];
}

export function RoleChart({ data }: Props) {
  if (!data.length) {
    return (
      <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
        Нет данных по ролям
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="role"
          outerRadius={90}
          label
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}