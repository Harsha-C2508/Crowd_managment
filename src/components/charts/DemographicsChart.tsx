import { useMemo } from 'react';
import { Paper, Text, Group, Stack } from '@mantine/core';
import {
  PieChart, Pie, Cell, ResponsiveContainer as PieContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import maleIcon from '../../assets/male.png';
import femaleIcon from '../../assets/female.png';
import type { DemoBucket } from '../../types';

// TODO: these have alpha baked in — might want to separate opacity for hover states later
const MALE_COLOR = '#2A7F7D99';
const FEMALE_COLOR = '#47B2B066';

interface Props {
  data: DemoBucket[];
  malePercent?: number;
  femalePercent?: number;
}

function formatHour(local: string): string {
  const timePart = local.split(' ')[1] ?? local;
  return timePart.slice(0, 5);
}

export default function DemographicsChart({ data, malePercent = 0, femalePercent = 0 }: Props) {
  const hasData = data.length > 0;

  const { totalCrowd, chartData } = useMemo(() => {
    const m = data.reduce((sum, b) => sum + b.male, 0);
    const f = data.reduce((sum, b) => sum + b.female, 0);
    const points = data.map((b) => ({
      hour: formatHour(b.local),
      male: Math.round(b.male * 10) / 10,
      female: Math.round(b.female * 10) / 10,
    }));
    return { totalCrowd: m + f, chartData: points };
  }, [data]);

  const pieData = hasData
    ? [
      { name: 'Female', value: femalePercent },
      { name: 'Male', value: malePercent },
      ]
    : [{ name: 'Empty', value: 100 }];

  const pieColors = hasData ? [ FEMALE_COLOR, MALE_COLOR] : ['#e5e7eb'];

  return (
    <div>
      <Text fw={600} size="md" mb="sm">Demographics</Text>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {/* Donut chart card */}
        <Paper p="lg" radius="md" withBorder style={{ borderColor: '#e5e7eb', width: 328, flexShrink: 0, gap: 12 }}>
          <Text fw={600} size="sm" mb="lg">Chart of Demographics</Text>

          <div style={{ position: 'relative', width: 180 }}>
            <PieContainer width={180} height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  cornerRadius={6}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={pieColors[i]} />
                  ))}
                </Pie>
              </PieChart>
            </PieContainer>
            {/* Center label */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <Text size="xs" c="dimmed" lh={1.2}>Total Crowd</Text>
              <Text fw={700} size="lg" lh={1.3}>
                {hasData ? '100%' : '—'}
              </Text>
            </div>
          </div>

          {/* Stacked legend */}
          <Stack gap={8} mt="lg" align="left">
            <Group gap={8}>
              <img src={maleIcon} alt="Male" width={14} height={18} style={{ flexShrink: 0 }} />
              <Text size="sm" fw={500}>
                {hasData ? `${malePercent}% Males` : '— Males'}
              </Text>
            </Group>
            <Group gap={8}>
              <img src={femaleIcon} alt="Female" width={14} height={18} style={{ flexShrink: 0 }} />
              <Text size="sm" fw={500}>
                {hasData ? `${femalePercent}% Females` : '— Females'}
              </Text>
            </Group>
          </Stack>
        </Paper>

        {/* Demographics time-series chart */}
        <Paper p="lg" radius="md" withBorder style={{ borderColor: '#e5e7eb', flex: 1, minWidth: 0 }}>
          <Group justify="space-between" align="center" mb="md">
            <Text fw={600} size="sm">Demographics Analysis</Text>
            <Stack gap={4}>
              <Group gap={4}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: MALE_COLOR }} />
                <Text size="xs" c="dimmed">Male</Text>
              </Group>
              <Group gap={4}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: FEMALE_COLOR }} />
                <Text size="xs" c="dimmed">Female</Text>
              </Group>
            </Stack>
          </Group>

          {hasData ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 20, left: 0 }}>
                <defs>
                  <linearGradient id="maleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={MALE_COLOR} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={MALE_COLOR} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="femaleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={FEMALE_COLOR} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={FEMALE_COLOR} stopOpacity={0.02} />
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
                />
                <Area
                  type="monotone" dataKey="male" stroke={MALE_COLOR} strokeWidth={2}
                  fill="url(#maleGrad)" name="Male" dot={false}
                  activeDot={{ r: 4, stroke: MALE_COLOR, strokeWidth: 2, fill: '#fff' }}
                />
                <Area
                  type="monotone" dataKey="female" stroke={FEMALE_COLOR} strokeWidth={2}
                  fill="url(#femaleGrad)" name="Female" dot={false}
                  activeDot={{ r: 4, stroke: FEMALE_COLOR, strokeWidth: 2, fill: '#fff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Text c="dimmed" ta="center" py="xl" size="sm">
              No demographic data available for this range.
            </Text>
          )}
        </Paper>
      </div>
    </div>
  );
}
