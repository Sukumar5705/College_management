import React from 'react';
import type { OwnerFilterState } from '../../hooks/useOwnerFilters';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';

export const OwnerFilters: React.FC<{ f: OwnerFilterState; period?: boolean }> = ({ f, period = true }) => {
  const branches = useAsync(() => repositories.admin.listBranches());
  return (
    <div className="own-filters" role="group" aria-label="Filters">
      <label>Branch<select value={f.branchId} onChange={(e) => f.set('branch', e.target.value)}><option value="all">All branches</option>{branches.data?.map((b) => <option key={b.branch.id} value={b.branch.id}>{b.branch.name}</option>)}</select></label>
      {period && <label>Period<select value={f.period} onChange={(e) => f.set('period', e.target.value)}><option value="today">Today</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option></select></label>}
    </div>
  );
};

export const Kpi: React.FC<{ label: string; value: string | number; hint?: string }> = ({ label, value, hint }) => (
  <div className="kpi"><small>{label}</small><b>{value}</b>{hint && <small>{hint}</small>}</div>
);
export const DemoNote: React.FC<{ children?: React.ReactNode }> = ({ children }) => <p className="note demo-note">{children ?? 'Demo data: figures come from mock records held in memory, and payments are simulated.'}</p>;
