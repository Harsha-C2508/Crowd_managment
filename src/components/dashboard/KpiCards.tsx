import { Paper, Text, Group } from '@mantine/core';
import type { Site } from '../../types';

interface TrendInfo {
  percent: number;
  up: boolean;
  label: string;
}

interface Props {
  footfall: number | null;
  avgDwell: number | null;
  occupancyCount: number | null;
  activeSite: Site | null;
  occupancyTrend: TrendInfo | null;
  footfallTrend: TrendInfo | null;
  dwellTrend: TrendInfo | null;
}

function WaveIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10" fill="none" style={{ flexShrink: 0 }}>
      <path
        d="M1 5C2.5 2 4 2 5.5 5C7 8 8.5 8 10 5C11.5 2 13 2 13 5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

interface KpiCellProps {
  label: string;
  value: string;
  trend: TrendInfo | null;
}

function KpiCell({ label, value, trend }: KpiCellProps) {
  const trendColor = trend ? (trend.up ? '#0d9488' : '#ef4444') : '#9ca3af';

  return (
    <div style={{ flex: 1, padding: '20px 24px' }}>
      <Text size="sm" c="dimmed" fw={500}>{label}</Text>
      <Text fw={700} mt={6} mb={12} style={{ fontSize: 28, lineHeight: 1.2, color: '#111827' }}>
        {value}
      </Text>
      <Group gap={6} align="center">
        {trend ? (
          <>
            <WaveIcon color={trendColor} />
            <Text size="xs" c={trend.up ? 'teal' : 'red'} fw={500}>
              {trend.percent}% {trend.up ? 'More' : 'Less'} than {trend.label}
            </Text>
          </>
        ) : (
          <Text size="xs" c="dimmed" fw={500}>—</Text>
        )}
      </Group>
    </div>
  );
}

export default function KpiCards({
  footfall, avgDwell, occupancyCount,
  occupancyTrend, footfallTrend, dwellTrend,
}: Props) {
  const dwellMin = avgDwell != null ? Math.floor(avgDwell) : 0;
  const dwellSec = avgDwell != null ? Math.round((avgDwell - Math.floor(avgDwell)) * 60) : 0;

  return (
    <div style={{ display: 'flex', gap: 16 }}>
      {/* First two KPIs grouped in one card */}
      <Paper radius="md" withBorder style={{ borderColor: '#e5e7eb', display: 'flex', flex: 2 }}>
        <KpiCell
          label="Live Occupancy"
          value={occupancyCount != null ? occupancyCount.toLocaleString() : '—'}
          trend={occupancyTrend}
        />
        <div style={{ width: 1, background: '#e5e7eb', alignSelf: 'stretch', margin: '16px 0' }} />
        <KpiCell
          label="Today's Footfall"
          value={footfall != null ? footfall.toLocaleString() : '—'}
          trend={footfallTrend}
        />
      </Paper>

      {/* Third KPI as a separate card */}
      <Paper radius="md" withBorder style={{ borderColor: '#e5e7eb', flex: 1 }}>
        <KpiCell
          label="Avg Dwell Time"
          value={avgDwell != null ? `${String(dwellMin).padStart(2, '0')}min ${String(dwellSec).padStart(2, '0')}sec` : '—'}
          trend={dwellTrend}
        />
      </Paper>
    </div>
  );
}
