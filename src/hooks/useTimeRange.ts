import { useState, useMemo } from 'react';
import { getRange } from '../utils/date';
import type { RangeKey } from '../types';

export function useTimeRange(initial: RangeKey = 'today') {
  const [rangeKey, setRangeKey] = useState<RangeKey>(initial);
  const { fromUtc, toUtc } = useMemo(() => getRange(rangeKey), [rangeKey]);
  return { rangeKey, setRangeKey, fromUtc, toUtc };
}
