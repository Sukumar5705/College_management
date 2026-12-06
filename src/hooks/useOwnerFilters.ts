import { useSearchParams } from 'react-router-dom';
import type { Period } from '../data/contracts/admin';

export interface OwnerFilterState { branchId: string; period: Period; set: (key: 'branch' | 'period', value: string) => void; }
/** Branch + period filters live in the URL so a filtered view can be shared. */
export function useOwnerFilters(defaultPeriod: Period = '30d'): OwnerFilterState {
  const [params, setParams] = useSearchParams();
  const period = (['today', '7d', '30d'].includes(params.get('period') ?? '') ? params.get('period') : defaultPeriod) as Period;
  const set = (key: 'branch' | 'period', value: string) => setParams((p) => { const n = new URLSearchParams(p); if (value === 'all' && key === 'branch') n.delete(key); else n.set(key, value); return n; }, { replace: true });
  return { branchId: params.get('branch') ?? 'all', period, set };
}
