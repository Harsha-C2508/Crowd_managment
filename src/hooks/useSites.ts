import { useEffect, useState, useCallback } from 'react';
import { fetchSites } from '../services/api';
import type { Site } from '../types';

const SITE_STORAGE_KEY = 'crowd_selected_site';

export function useSites() {
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSiteState] = useState<string>(
    () => sessionStorage.getItem(SITE_STORAGE_KEY) ?? '',
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchKey, setFetchKey] = useState(0);

  const setSelectedSite = useCallback((id: string) => {
    setSelectedSiteState(id);
    if (id) {
      sessionStorage.setItem(SITE_STORAGE_KEY, id);
    } else {
      sessionStorage.removeItem(SITE_STORAGE_KEY);
    }
  }, []);

  const retrySites = useCallback(() => {
    setError(null);
    setLoading(true);
    setFetchKey((k) => k + 1);
  }, []);

  useEffect(() => {
    fetchSites()
      .then((s) => {
        setSites(s);
        setError(null);
        const persisted = sessionStorage.getItem(SITE_STORAGE_KEY);
        const match = persisted && s.find((site) => site.siteId === persisted);
        if (match) {
          setSelectedSiteState(persisted);
        } else if (s.length > 0) {
          setSelectedSite(s[0].siteId);
        }
      })
      .catch((err) => {
        console.log('failed to load sites', err);
        setError(err instanceof Error ? err.message : 'Failed to load sites');
      })
      .finally(() => setLoading(false));
  }, [setSelectedSite, fetchKey]);

  const activeSite = sites.find((s) => s.siteId === selectedSite) ?? null;

  return { sites, selectedSite, setSelectedSite, activeSite, loading, error, retrySites };
}

export function clearPersistedSite() {
  sessionStorage.removeItem(SITE_STORAGE_KEY);
}
