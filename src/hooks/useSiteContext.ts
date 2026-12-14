import { useOutletContext } from 'react-router-dom';
import type { Site, Alert } from '../types';

interface SiteContext {
  sites: Site[];
  selectedSite: string;
  setSelectedSite: (id: string) => void;
  activeSite: Site | null;
  loading: boolean;
  error: string | null;
  retrySites: () => void;
  alerts: Alert[];
  refreshCounter: number;
}

// pulls shared state from DashboardLayout's outlet context
export function useSiteContext() {
  return useOutletContext<SiteContext>();
}
