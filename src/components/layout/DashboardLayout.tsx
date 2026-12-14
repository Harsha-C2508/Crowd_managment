import { useEffect, useState, useCallback, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import ApiErrorBanner from '../common/ApiErrorBanner';
import { useSites } from '../../hooks/useSites';
import { connectSocket, disconnectSocket } from '../../services/socket';
import type { Alert } from '../../types';
import '../../styles/DashboardLayout.css';

// throttle socket-driven refreshes so we don't spam the API when lots of events fire
const REFRESH_THROTTLE = 10_000;

export default function DashboardLayout() {
  const siteState = useSites();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [refreshCounter, setRefreshCounter] = useState(0);
  const lastRefresh = useRef(0);

  const triggerRefresh = useCallback(() => {
    const now = Date.now();
    if (now - lastRefresh.current < REFRESH_THROTTLE) return;
    lastRefresh.current = now;
    setRefreshCounter((c) => c + 1);
  }, []);

  useEffect(() => {
    const socket = connectSocket();
    console.log('socket connected');

    socket.on('alert', (data: Alert) => {
      setAlerts((prev) => [data, ...prev].slice(0, 50));
      triggerRefresh();
    });

    socket.on('live_occupancy', () => {
      triggerRefresh();
    });

    return () => { disconnectSocket(); };
  }, [triggerRefresh]);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-right">
        <TopNav
          sites={siteState.sites}
          selectedSite={siteState.selectedSite}
          onSiteChange={siteState.setSelectedSite}
          activeSite={siteState.activeSite}
          alerts={alerts}
        />
        <main className="dashboard-main">
          {siteState.error && (
            <div style={{ marginBottom: 16 }}>
              <ApiErrorBanner
                message={`Could not load sites: ${siteState.error}`}
                onRetry={siteState.retrySites}
              />
            </div>
          )}
          <Outlet context={{ ...siteState, alerts, refreshCounter }} />
        </main>
      </div>
    </div>
  );
}
