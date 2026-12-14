import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Group, Title, Text, Menu, Button, Skeleton, Paper } from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';
import {
  fetchFootfall, fetchDwell, fetchOccupancy, fetchDemographics,
} from '../services/api';
import { useSiteContext } from '../hooks/useSiteContext';
import { useTimeRange } from '../hooks/useTimeRange';
import { getRange, RANGE_OPTIONS, RANGE_LABELS, getPreviousRange } from '../utils/date';
import ApiErrorBanner from '../components/common/ApiErrorBanner';
import KpiCards from '../components/dashboard/KpiCards';
import OccupancyChart from '../components/charts/OccupancyChart';
import DemographicsChart from '../components/charts/DemographicsChart';
import type { OccupancyBucket, DemoBucket, RangeKey } from '../types';
import '../styles/Overview.css';

interface TrendInfo { percent: number; up: boolean; label: string; }

function computeTrend(current: number | null, previous: number | null, label: string): TrendInfo | null {
  if (current == null || previous == null || previous === 0) return null;
  const diff = ((current - previous) / previous) * 100;
  return { percent: Math.abs(Math.round(diff)), up: diff >= 0, label };
}

export default function Overview() {
  const { selectedSite, activeSite, loading, refreshCounter } = useSiteContext();
  const { rangeKey, setRangeKey } = useTimeRange('today');

  const [dataLoaded, setDataLoaded] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [footfall, setFootfall] = useState<number | null>(null);
  const [avgDwell, setAvgDwell] = useState<number | null>(null);
  const [occupancyCount, setOccupancyCount] = useState<number | null>(null);
  const [occupancy, setOccupancy] = useState<OccupancyBucket[]>([]);
  const [demographics, setDemographics] = useState<DemoBucket[]>([]);
  const [prevFootfall, setPrevFootfall] = useState<number | null>(null);
  const [prevDwell, setPrevDwell] = useState<number | null>(null);
  const [prevOccupancy, setPrevOccupancy] = useState<number | null>(null);

  const trendLabel = rangeKey === 'today' ? 'yesterday'
    : rangeKey === 'yesterday' ? 'day before' : 'previous period';

  const occupancyTrend = useMemo(() => computeTrend(occupancyCount, prevOccupancy, trendLabel), [occupancyCount, prevOccupancy, trendLabel]);
  const footfallTrend = useMemo(() => computeTrend(footfall, prevFootfall, trendLabel), [footfall, prevFootfall, trendLabel]);
  const dwellTrend = useMemo(() => computeTrend(avgDwell, prevDwell, trendLabel), [avgDwell, prevDwell, trendLabel]);

  const { malePercent, femalePercent } = useMemo(() => {
    const totalMale = demographics.reduce((sum, b) => sum + b.male, 0);
    const totalFemale = demographics.reduce((sum, b) => sum + b.female, 0);
    const total = totalMale + totalFemale;
    if (total === 0) return { malePercent: 0, femalePercent: 0 };
    return {
      malePercent: Math.round((totalMale / total) * 100),
      femalePercent: Math.round((totalFemale / total) * 100),
    };
  }, [demographics]);

  // refs to avoid stale closures in doFetch — took me a while to debug this
  const rangeKeyRef = useRef(rangeKey);
  rangeKeyRef.current = rangeKey;
  const siteRef = useRef(selectedSite);
  siteRef.current = selectedSite;

  const doFetch = useCallback(async (showLoader: boolean, signal: AbortSignal) => {
    const site = siteRef.current;
    if (!site) return;
    if (showLoader) setFetching(true);

    const { fromUtc, toUtc } = getRange(rangeKeyRef.current);
    const range = { siteId: site, fromUtc, toUtc };
    const prev = getPreviousRange(fromUtc, toUtc);
    const prevRange = { siteId: site, fromUtc: prev.fromUtc, toUtc: prev.toUtc };

    try {
      const [ff, dw, oc, dm, pff, pdw, poc] = await Promise.all([
        fetchFootfall(range),
        fetchDwell(range),
        fetchOccupancy(range),
        fetchDemographics(range),
        fetchFootfall(prevRange).catch(() => null),
        fetchDwell(prevRange).catch(() => null),
        fetchOccupancy(prevRange).catch(() => null),
      ]);
      if (signal.aborted) return;
      setFetchError(null);
      setFootfall(ff.footfall);
      setAvgDwell(dw.avgDwellMinutes);
      const buckets = oc.buckets ?? [];
      setOccupancy(buckets);
      const lastNonZero = [...buckets].reverse().find((b) => b.avg > 0);
      setOccupancyCount(lastNonZero ? Math.round(lastNonZero.avg) : null);
      setDemographics(dm.buckets ?? []);
      setPrevFootfall(pff?.footfall ?? null);
      setPrevDwell(pdw?.avgDwellMinutes ?? null);
      const prevBuckets = poc?.buckets ?? [];
      const prevLastNonZero = [...prevBuckets].reverse().find((b) => b.avg > 0);
      setPrevOccupancy(prevLastNonZero ? Math.round(prevLastNonZero.avg) : null);
    } catch (err) {
      if (!signal.aborted) {
        console.log('overview fetch failed', err);
        setFetchError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      }
    } finally {
      if (!signal.aborted) {
        setDataLoaded(true);
        setFetching(false);
      }
    }
  }, []);

  const [retryKey, setRetryKey] = useState(0);
  const retryFetch = useCallback(() => {
    setFetchError(null);
    setRetryKey((k) => k + 1);
  }, []);

  // fetch when site/range changes
  useEffect(() => {
    const ac = new AbortController();
    doFetch(true, ac.signal);
    return () => ac.abort();
  }, [selectedSite, rangeKey, retryKey, doFetch]);

  // refresh on socket events
  const prevRefreshCounter = useRef(refreshCounter);
  useEffect(() => {
    if (refreshCounter === prevRefreshCounter.current) return;
    prevRefreshCounter.current = refreshCounter;
    const ac = new AbortController();
    doFetch(false, ac.signal);
    return () => ac.abort();
  }, [refreshCounter, doFetch]);

  // fallback poll in case socket drops — 60s seemed reasonable
  // TODO: maybe make this configurable or disable when socket is healthy
  useEffect(() => {
    const id = setInterval(() => {
      const ac = new AbortController();
      doFetch(false, ac.signal);
    }, 60_000);
    return () => clearInterval(id);
  }, [doFetch]);

  const showSkeleton = loading || !dataLoaded || fetching;

  return (
    <div className="overview">
      <Group justify="space-between" align="center">
        <Title order={3} style={{ color: '#111827' }}>Overview</Title>
        <Group gap="sm">
          <Menu shadow="md" width={160} position="bottom-end">
            <Menu.Target>
              <Button variant="default" size="sm" radius="md"
                leftSection={<IconCalendar size={16} />}
                styles={{ root: { fontWeight: 500 } }}
              >
                {RANGE_LABELS[rangeKey]}
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              {RANGE_OPTIONS.map((key) => (
                <Menu.Item key={key} onClick={() => setRangeKey(key as RangeKey)}
                  style={{
                    fontWeight: key === rangeKey ? 600 : 400,
                    color: key === rangeKey ? '#0d9488' : undefined,
                    backgroundColor: key === rangeKey ? 'rgba(13,148,136,0.06)' : undefined,
                  }}
                >{RANGE_LABELS[key]}</Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Group>

      {fetchError && (
        <ApiErrorBanner
          message={fetchError}
          onRetry={retryFetch}
          onDismiss={() => setFetchError(null)}
        />
      )}

      {showSkeleton ? (
        <>
          <div style={{ display: 'flex', gap: 16 }}>
            <Paper radius="md" withBorder style={{ borderColor: '#e5e7eb', display: 'flex', flex: 2, padding: 20, gap: 16 }}>
              <div style={{ flex: 1 }}>
                <Skeleton height={14} width="50%" mb={10} />
                <Skeleton height={32} width="40%" mb={12} />
                <Skeleton height={12} width="70%" />
              </div>
              <div style={{ width: 1, background: '#e5e7eb', alignSelf: 'stretch' }} />
              <div style={{ flex: 1 }}>
                <Skeleton height={14} width="55%" mb={10} />
                <Skeleton height={32} width="35%" mb={12} />
                <Skeleton height={12} width="65%" />
              </div>
            </Paper>
            <Paper radius="md" withBorder style={{ borderColor: '#e5e7eb', flex: 1, padding: 20 }}>
              <Skeleton height={14} width="50%" mb={10} />
              <Skeleton height={32} width="60%" mb={12} />
              <Skeleton height={12} width="65%" />
            </Paper>
          </div>
          <Paper p="lg" radius="md" withBorder style={{ borderColor: '#e5e7eb' }}>
            <Group justify="space-between" mb="md">
              <Skeleton height={18} width={160} />
              <Skeleton height={14} width={80} />
            </Group>
            <Skeleton height={280} radius="md" />
          </Paper>
          <div>
            <Skeleton height={18} width={130} mb="sm" />
            <div style={{ display: 'flex', gap: 16 }}>
              <Paper p="lg" radius="md" withBorder style={{ borderColor: '#e5e7eb', width: 328, flexShrink: 0 }}>
                <Skeleton height={14} width={160} mb="lg" />
                <Skeleton height={180} circle mx="auto" mb="lg" />
                <Skeleton height={12} width={100} mb={8} />
                <Skeleton height={12} width={110} />
              </Paper>
              <Paper p="lg" radius="md" withBorder style={{ borderColor: '#e5e7eb', flex: 1, minWidth: 0 }}>
                <Group justify="space-between" mb="md">
                  <Skeleton height={14} width={160} />
                  <Skeleton height={28} width={60} />
                </Group>
                <Skeleton height={260} radius="md" />
              </Paper>
            </div>
          </div>
        </>
      ) : (
        <>
          <KpiCards footfall={footfall} avgDwell={avgDwell} occupancyCount={occupancyCount}
            activeSite={activeSite} occupancyTrend={occupancyTrend}
            footfallTrend={footfallTrend} dwellTrend={dwellTrend} />
          <OccupancyChart data={occupancy} />
          <DemographicsChart data={demographics} malePercent={malePercent} femalePercent={femalePercent} />
        </>
      )}
    </div>
  );
}
