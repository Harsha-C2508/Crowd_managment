import type { Site } from '../../types';

interface Props {
  sites: Site[];
  value: string;
  onChange: (siteId: string) => void;
}

export default function SiteSelector({ sites, value, onChange }: Props) {
  return (
    <select
      className="site-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {sites.map((s) => (
        <option key={s.siteId} value={s.siteId}>
          {s.name} — {s.city}, {s.country}
        </option>
      ))}
    </select>
  );
}
