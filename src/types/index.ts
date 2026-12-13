export type RangeKey =
  | 'today'
  | 'yesterday'
  | '3days'
  | '1week'
  | '1month'
  | '3months'
  | '6months'
  | '1year';

export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: 'high' | 'medium' | 'low';
}

export interface Site {
  siteId: string;
  name: string;
  timezone: string;
  country: string;
  city: string;
  zones: Zone[];
}

export interface TimeRange {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface FootfallResponse extends TimeRange {
  footfall: number;
}

export interface DwellResponse extends TimeRange {
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyBucket {
  utc: number;
  local: string;
  avg: number;
}

export interface DemoBucket {
  utc: number;
  local: string;
  male: number;
  female: number;
}

export interface EntryExitRecord {
  personId: string;
  personName: string;
  zoneId: string;
  zoneName: string;
  severity: string;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
  gender: string;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryExitRecord[];
}

export interface Alert {
  eventId: string;
  ts: number;
  direction: string;
  personName: string;
  severity: string;
  zoneName: string;
  zoneId: string;
  siteName: string;
  siteId: string;
  personId?: string;
}
