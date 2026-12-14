import { useMemo } from 'react';
import { Paper, Text, Group } from '@mantine/core';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import type { OccupancyBucket } from '../../types';

interface Props {
  data: OccupancyBucket[];
}

interface ChartPoint {
  hour: string;
  avg: number | null;
}

function formatHour(local: string): string {
  const timePart = local.split(' ')[1] ?? local;
  return timePart.slice(0, 5);
}

function addTrailingUntil(points: ChartPoint[], nowHour: number): ChartPoint[] {
  if (points.length === 0) return points;
  const last = points[points.length - 1].hour;
  const [hh, mm] = last.split(':').map(Number);
  const endHour = Math.min(nowHour + 2, 24);
  const result = [...points];
  let h = hh;
  while (true) {
    h = (h + 1) % 24;
    if (h > endHour || result.length > points.length + 14) break;
    result.push({ hour: `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, avg: null });
  }
  return result;
}

// TODO: recharts doesn't export a proper type for custom label viewBox
function LiveLabel({ viewBox }: any) {
  if (!viewBox) return null;
  const { x } = viewBox;
  return (
    <g>
      <foreignObject x={x - 18} y={4} width={36} height={18}>
        <div
          style={{
            background: '#ef4444',
            color: '#fff',
            fontSize: 9,
            fontWeight: 700,
            borderRadius: 3,
            textAlign: 'center',
            lineHeight: '18px',
            letterSpacing: 0.5,
          }}
        >
          LIVE
        </div>
      </foreignObject>
    </g>
  );
}

export default function OccupancyChart({ data }: Props) {
  const { chartData, liveIndex } = useMemo(() => {
    const points: ChartPoint[] = data.map((b) => ({ hour: formatHour(b.local), avg: b.avg }));
    const lastWithData = [...points].reverse().find((p) => p.avg !== null && p.avg > 0);
    const liveLabel = lastWithData?.hour ?? null;
    const nowHour = new Date().getHours();
    const extended = addTrailingUntil(points, nowHour);
    return { chartData: extended, liveIndex: liveLabel };
  }, [data]);

  return (
    <Paper p="lg" radius="md" withBorder style={{ borderColor: '#e5e7eb' }}>
      <Group justify="space-between" align="center" mb="md">
        <Text fw={600} size="md">Overall Occupancy</Text>
        <Group gap={6}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#009490' }} />
          <Text size="xs" c="dimmed">Occupancy</Text>
        </Group>
      </Group>

      {chartData.length > 2 ? (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 24, right: 12, bottom: 20, left: 0 }}>
            <defs>
              <linearGradient id="occGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#009490" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#009490" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={false}
              label={{ value: 'Time', position: 'insideBottom', offset: -10, fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={false}
              label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 10, fontSize: 12, fill: '#6b7280' }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                fontSize: 12,
                border: '1px solid #e5e7eb',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
              labelStyle={{ fontWeight: 600, marginBottom: 2 }}
              // FIXME: recharts Tooltip formatter type is weird, using any for now
            formatter={(value: any) => (value != null ? [value.toFixed(1), 'Occupancy'] : ['-', 'Occupancy'])}
            />
            <Area
              type="monotone"
              dataKey="avg"
              stroke="#009490"
              strokeWidth={2}
              fill="url(#occGradient)"
              name="Occupancy"
              dot={false}
              activeDot={{ r: 4, stroke: '#009490', strokeWidth: 2, fill: '#fff' }}
              connectNulls={false}
            />
            {liveIndex && (
              <ReferenceLine
                x={liveIndex}
                stroke="#ef4444"
                strokeDasharray="4 3"
                strokeWidth={1.5}
                label={<LiveLabel />}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <Text c="dimmed" ta="center" py="xl" size="sm">
          No occupancy data available for this range.
        </Text>
      )}
    </Paper>
  );
}
