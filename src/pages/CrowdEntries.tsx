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

  const doFetch = useCallback(async (signal: AbortSignal) => {
    const site = siteRef.current;
    if (!site) return;
    setLoading(true);
    const { fromUtc, toUtc } = getRange(rangeKeyRef.current);
    try {
      const res = await fetchEntryExit({
        siteId: site,
        fromUtc,
        toUtc,
        pageSize: PAGE_SIZE,
        pageNumber: pageRef.current,
      });
      if (signal.aborted) return;
      setFetchError(null);
      setRecords(res.records);
      setTotalRecords(res.totalRecords);
    } catch (err) {
      if (!signal.aborted) {
        console.log('entries fetch error', err);
        setFetchError(err instanceof Error ? err.message : 'Failed to load entries');
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  const [retryKey, setRetryKey] = useState(0);
  const retryFetch = useCallback(() => {
    setFetchError(null);
    setRetryKey((k) => k + 1);
  }, []);

  // fetch when deps change
  useEffect(() => {
    const ac = new AbortController();
    doFetch(ac.signal);
    return () => ac.abort();
  }, [selectedSite, page, rangeKey, retryKey, doFetch]);

  // refresh on socket events
  const prevRefreshCounter = useRef(refreshCounter);
  useEffect(() => {
    if (refreshCounter === prevRefreshCounter.current) return;
    prevRefreshCounter.current = refreshCounter;
    const ac = new AbortController();
    doFetch(ac.signal);
    return () => ac.abort();
  }, [refreshCounter, doFetch]);

  // fallback poll
  useEffect(() => {
    const id = setInterval(() => {
      const ac = new AbortController();
      doFetch(ac.signal);
    }, 60_000);
    return () => clearInterval(id);
  }, [doFetch]);

  useEffect(() => { setPage(1); }, [selectedSite, rangeKey]);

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
        onPageChange={setPage}
      />
    </div>
  );
}
