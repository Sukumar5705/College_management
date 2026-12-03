import React, { useMemo, useState } from 'react';
import { ActivityFeed } from '../../components/shared/ActivityFeed';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SearchBar } from '../../components/shared/SearchBar';
import { EmptyState } from '../../components/shared/EmptyState';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapMembershipStatus } from '../../components/ui/statusMappers';
import { PageHeader } from '../../components/shared/PageHeader';
import { Button } from '../../components/ui/Button';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { toActivityItem } from './activityMapper';
import './operations.css';

export const StaffHistoryPage: React.FC = () => {
  const state = useAsync(() => repositories.dashboard.getHistory());
  return (<div className="stack"><PageHeader className="page-header--flush" title="History" subtitle="Desk activity" />
    <AsyncBoundary state={state}>{(h) => <Card padding="lg"><ActivityFeed className="ops-activity" title="" items={h.map((a) => toActivityItem(a))} /></Card>}</AsyncBoundary></div>);
};

export const StaffStudentsPage: React.FC = () => {
  const state = useAsync(() => repositories.dashboard.getStudentDirectory());
  const [q, setQ] = useState('');
  const list = useMemo(() => (state.data ?? []).filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.seat.toLowerCase().includes(q.toLowerCase())), [state.data, q]);
  return (<div className="stack"><PageHeader className="page-header--flush" title="Students" subtitle="Directory" />
    <SearchBar value={q} onChange={setQ} placeholder="Search by name or seat" />
    <AsyncBoundary state={state}>{() => (list.length ? <Card padding="md">{list.map((s) => (
      <div key={s.id} className="ops-list-row"><Avatar name={s.name} /><div><b>{s.name}</b><small>Seat {s.seat} • {s.plan}</small></div><StatusBadge {...mapMembershipStatus(s.status)} /></div>))}</Card> : <EmptyState title="No students found" description="Try a different name or seat." />)}</AsyncBoundary></div>);
};

export const StaffSettingsPage: React.FC = () => (
  <div className="stack"><PageHeader className="page-header--flush" title="Settings" subtitle="Staff account" />
    <Card padding="lg" className="stack"><div className="row"><Avatar name="Tejas Patil" size="large" /><div><b>Tejas Patil</b><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>Desk Operator • Main Branch</p></div></div>
      <Button variant="outline" fullWidth>Notification preferences</Button><Button variant="muted" fullWidth>Sign out</Button></Card></div>
);
