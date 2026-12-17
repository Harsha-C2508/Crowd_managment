import type { Alert } from '../../types';
import { formatTime } from '../../utils/date';

interface Props {
  alerts: Alert[];
}

export default function AlertsFeed({ alerts }: Props) {
  return (
    <section className="alerts-section">
      <h3>Real-time Alerts</h3>
      <div className="alerts-feed">
        {alerts.length === 0 ? (
          <p className="no-data">No alerts yet. Start the simulation to receive live events.</p>
        ) : (
          alerts.map((a) => (
            <div key={a.eventId} className={`alert-item severity-${a.severity}`}>
              <span className="alert-badge">{a.severity}</span>
              <span className="alert-msg">{a.personName} — {a.direction} at {a.zoneName}</span>
              <span className="alert-time">{formatTime(a.ts)}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
