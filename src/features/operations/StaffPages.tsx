import React from 'react';
import { ActivityFeed } from '../../components/shared/ActivityFeed';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { PageHeader } from '../../components/shared/PageHeader';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { toActivityItem } from './activityMapper';
import './operations.css';

export const StaffHistoryPage: React.FC = () => {
  const state = useAsync(() => repositories.dashboard.getHistory());
  return (<div className="stack"><PageHeader className="page-header--flush" title="History" subtitle="Desk activity" />
    <AsyncBoundary state={state}>{(h) => <Card padding="lg"><ActivityFeed className="ops-activity" title="" items={h.map((a) => toActivityItem(a))} /></Card>}</AsyncBoundary></div>);
};

export const StaffSettingsPage: React.FC = () => (
  <div className="stack"><PageHeader className="page-header--flush" title="Settings" subtitle="Staff account" />
    <Card padding="lg" className="stack"><div className="row"><Avatar name="Tejas Patil" size="large" /><div><b>Tejas Patil</b><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>Desk Operator • Main Branch</p></div></div>
      <Button variant="outline" fullWidth>Notification preferences</Button><Button variant="muted" fullWidth>Sign out</Button></Card></div>
);
