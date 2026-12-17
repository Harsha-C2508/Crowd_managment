import { useEffect, useState, useRef, useCallback } from 'react';
import { Group, Title, Text, Menu, Button } from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';
import { fetchEntryExit } from '../services/api';
import { useSiteContext } from '../hooks/useSiteContext';
import { useTimeRange } from '../hooks/useTimeRange';
import { getRange, RANGE_OPTIONS, RANGE_LABELS } from '../utils/date';
import ApiErrorBanner from '../components/common/ApiErrorBanner';
import EntriesTable from '../components/entries/EntriesTable';
import type { EntryExitRecord, RangeKey } from '../types';
import '../styles/CrowdEntries.css';

const PAGE_SIZE = 20;

export default function CrowdEntries() {
  const { selectedSite, loading: sitesLoading, refreshCounter } = useSiteContext();
  const { rangeKey, setRangeKey } = useTimeRange('today');

  const [records, setRecords] = useState<EntryExitRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const rangeKeyRef = useRef(rangeKey);
  rangeKeyRef.current = rangeKey;
  const siteRef = useRef(selectedSite);
  siteRef.current = selectedSite;
  const pageRef = useRef(page);
  pageRef.current = page;

  // Single abort controller — only one request is ever in-flight
  const abortRef = useRef<AbortController | null>(null);

  const doFetch = useCallback(async (showLoader = true) => {
    const site = siteRef.current;
    if (!site) return;

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    if (showLoader) setLoading(true);
    const { fromUtc, toUtc } = getRange(rangeKeyRef.current);
    try {
      const res = await fetchEntryExit({
        siteId: site,
        fromUtc,
        toUtc,
        pageSize: PAGE_SIZE,
        pageNumber: pageRef.current,
      }, ac.signal);
      if (ac.signal.aborted) return;
      setFetchError(null);
      setRecords(res.records);
      setTotalRecords(res.totalRecords);
    } catch (err) {
      if (ac.signal.aborted) return;
      console.log('entries fetch error', err);
      setFetchError(err instanceof Error ? err.message : 'Failed to load entries');
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
  }, []);

  const [retryKey, setRetryKey] = useState(0);
  const retryFetch = useCallback(() => {
    setFetchError(null);
    setRetryKey((k) => k + 1);
  }, []);

  // Pagination — imperative to avoid double-fire from page dep
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
    pageRef.current = newPage;
    doFetch();
  }, [doFetch]);

  // Fetch when site / range / retry changes — resets page to 1
  useEffect(() => {
    setPage(1);
    pageRef.current = 1;
    doFetch();
    return () => abortRef.current?.abort();
  }, [selectedSite, rangeKey, retryKey, doFetch]);

  // Refresh on socket events (silent — no loader)
  const prevRefreshCounter = useRef(refreshCounter);
  useEffect(() => {
    if (refreshCounter === prevRefreshCounter.current) return;
    prevRefreshCounter.current = refreshCounter;
    doFetch(false);
  }, [refreshCounter, doFetch]);

  // Fallback poll — 60s
  useEffect(() => {
    const id = setInterval(() => doFetch(false), 60_000);
    return () => clearInterval(id);
  }, [doFetch]);

  return (
    <div className="crowd-entries">
      <Group justify="space-between" align="center" mb="md">
        <Group gap="sm" align="baseline">
          <Title order={3} style={{ color: '#111827' }}>Crowd Entries</Title>
          <Text size="sm" c="dimmed">{totalRecords} total records</Text>
        </Group>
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
                  color: key === rangeKey ? '#009490' : undefined,
                  backgroundColor: key === rangeKey ? 'rgba(0,148,144,0.06)' : undefined,
                }}
              >{RANGE_LABELS[key]}</Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      </Group>

      {fetchError && (
        <ApiErrorBanner
          message={fetchError}
          onRetry={retryFetch}
          onDismiss={() => setFetchError(null)}
        />
      )}

      <EntriesTable
        records={records}
        loading={loading || sitesLoading}
        page={page}
        totalRecords={totalRecords}
        pageSize={PAGE_SIZE}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
