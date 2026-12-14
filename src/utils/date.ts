import { startOfDay, endOfDay, subDays, subMonths, subYears } from 'date-fns';
import type { RangeKey } from '../types';

// returns epoch-ms range for a given preset key
export function getRange(key: RangeKey): { fromUtc: number; toUtc: number } {
  const now = new Date();

  switch (key) {
    case 'today':
      return { fromUtc: startOfDay(now).getTime(), toUtc: now.getTime() };
    case 'yesterday':
      return {
        fromUtc: startOfDay(subDays(now, 1)).getTime(),
        toUtc: endOfDay(subDays(now, 1)).getTime(),
      };
    case '3days':
      return { fromUtc: subDays(now, 3).getTime(), toUtc: now.getTime() };
    case '1week':
      return { fromUtc: subDays(now, 7).getTime(), toUtc: now.getTime() };
    case '1month':
      return { fromUtc: subMonths(now, 1).getTime(), toUtc: now.getTime() };
    case '3months':
      return { fromUtc: subMonths(now, 3).getTime(), toUtc: now.getTime() };
    case '6months':
      return { fromUtc: subMonths(now, 6).getTime(), toUtc: now.getTime() };
    case '1year':
      return { fromUtc: subYears(now, 1).getTime(), toUtc: now.getTime() };
    default:
      return { fromUtc: startOfDay(now).getTime(), toUtc: now.getTime() };
  }
}

// shift the same duration back for "vs yesterday" / "vs previous period" comparisons
export function getPreviousRange(fromUtc: number, toUtc: number): { fromUtc: number; toUtc: number } {
  const duration = toUtc - fromUtc;
  return { fromUtc: fromUtc - duration, toUtc: fromUtc };
}

export const RANGE_LABELS: Record<RangeKey, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  '3days': '3 Days',
  '1week': '1 Week',
  '1month': '1 Month',
  '3months': '3 Months',
  '6months': '6 Months',
  '1year': '1 Year',
};

export const RANGE_OPTIONS: RangeKey[] = [
  'today', 'yesterday', '3days', '1week',
  '1month', '3months', '6months', '1year',
];

export function formatDateTime(epoch: number): string {
  return new Date(epoch).toLocaleString();
}

export function formatTime(epoch: number): string {
  return new Date(epoch).toLocaleTimeString();
}

// 12h format for the entries table
export function formatTime12(epoch: number): string {
  return new Date(epoch).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

// the backend returns local timestamps like "17/12/2026 08:48:08" so we
// parse those directly instead of converting from UTC again
export function localToTime12(local: string): string {
  const timePart = local.split(' ')[1];
  if (!timePart) return local;
  const [hh, mm] = timePart.split(':').map(Number);
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h = hh % 12 || 12;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${suffix}`;
}
