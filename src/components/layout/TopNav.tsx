import { useState } from 'react';
import { Drawer, Indicator, Text, Group, Badge, ScrollArea, Stack } from '@mantine/core';
import { IconMapPinFilled, IconBell, IconMapPin } from '@tabler/icons-react';
import type { Site, Alert } from '../../types';
import '../../styles/TopNav.css';

interface Props {
  sites: Site[];
  selectedSite: string;
  onSiteChange: (siteId: string) => void;
  activeSite: Site | null;
  alerts: Alert[];
}

const severityColors: Record<string, string> = {
  high: 'red',
  medium: 'yellow',
  low: 'teal',
};

function directionLabel(d: string): string {
  switch (d) {
    case 'entry': return 'Entered';
    case 'exit': return 'Exited';
    case 'zone-entry': return 'Entered Zone';
    case 'zone-exit': return 'Exited Zone';
    default: return d;
  }
}

function formatAlertDate(ts: number): { date: string; time: string } {
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const date = `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')} ${d.getFullYear()}`;
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return { date, time };
}

export default function TopNav({ sites, selectedSite, onSiteChange, activeSite, alerts }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastSeenCount, setLastSeenCount] = useState(0);

  const unreadCount = alerts.length - lastSeenCount;

  const handleOpen = () => {
    setDrawerOpen(true);
    setLastSeenCount(alerts.length);
  };

  return (
    <>
      <header className="topnav">
        {/* left: title + site selector */}
        <div className="topnav-left">
          <h2 className="topnav-title">Crowd Solutions</h2>
          <span className="topnav-divider" />
          <div className="topnav-site">
            <IconMapPinFilled size={14} className="topnav-pin" />
            <select
              className="topnav-select"
              value={selectedSite}
              onChange={(e) => onSiteChange(e.target.value)}
            >
              {sites.map((s) => (
                <option key={s.siteId} value={s.siteId}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* right side icons */}
        <div className="topnav-right">
          <span className="topnav-lang-badge">En</span>
          <Indicator
            inline
            size={8}
            offset={3}
            color="red"
            disabled={unreadCount <= 0}
            withBorder={false}
            processing={false}
          >
            <button
              className="topnav-icon-btn"
              aria-label="Notifications"
              onClick={handleOpen}
            >
              <IconBell size={20} />
            </button>
          </Indicator>
          <div className="topnav-avatar">
            {activeSite?.name?.charAt(0) ?? 'U'}
          </div>
        </div>
      </header>

      {/* Alerts drawer */}
      <Drawer
        opened={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={<Text fw={600} size="lg">Alerts</Text>}
        position="right"
        size="sm"
        padding="md"
        overlayProps={{ backgroundOpacity: 0.15, blur: 2 }}
        styles={{ content: { borderTopLeftRadius: 16 } }}
      >
        <ScrollArea h="calc(100vh - 100px)" offsetScrollbars>
          {alerts.length === 0 ? (
            <Text c="dimmed" ta="center" py="xl" size="sm">
              No alerts yet.
            </Text>
          ) : (
            <Stack gap="sm">
              {alerts.map((a, i) => {
                const { date, time } = formatAlertDate(a.ts);
                const isFirst = i === 0;
                return (
                  <div
                    key={a.eventId}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 10,
                      border: isFirst ? '1.5px solid #7ecac8' : '1px solid #e5e7eb',
                      background: isFirst ? '#f0fafa' : '#fff',
                    }}
                  >
                    <Text size="xs" c="dimmed" mb={4}>
                      {date}{'  '}<Text component="span" fw={700} size="xs" c="dark">{time}</Text>
                    </Text>
                    <Text fw={700} size="sm" mb={4}>
                      {a.personName} {directionLabel(a.direction)}
                    </Text>
                    <Group justify="space-between" align="center">
                      <Group gap={4}>
                        <IconMapPin size={13} color="#9ca3af" />
                        <Text size="xs" c="dimmed">{a.zoneName}</Text>
                      </Group>
                      <Badge
                        size="sm"
                        variant="filled"
                        color={severityColors[a.severity] ?? 'gray'}
                        tt="capitalize"
                        styles={{ root: { fontWeight: 600 } }}
                      >
                        {a.severity}
                      </Badge>
                    </Group>
                  </div>
                );
              })}
            </Stack>
          )}
        </ScrollArea>
      </Drawer>
    </>
  );
}
