import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Avatar } from '../components/ui/Avatar';
import { Divider } from '../components/ui/Divider';
import { SectionHeader } from '../components/shared/SectionHeader';
import { MetricCard } from '../components/shared/MetricCard';
import { StatStrip } from '../components/shared/StatStrip';
import { ActivityFeed } from '../components/shared/ActivityFeed';
import { EmptyState } from '../components/shared/EmptyState';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { SearchBar } from '../components/shared/SearchBar';
import { FilterBar } from '../components/shared/FilterBar';
import '../styles/responsive.css';

/**
 * /__dev/components — development-only playground. Must be excluded from
 * the production route tree (see AppRoutes wiring note below).
 */
export const ComponentShowcasePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  return (
    <div className="app-shell app-content--no-nav" style={{ padding: 20 }}>
      <h1 style={{ marginBottom: 24 }}>Component Showcase Preview</h1>

      <SectionHeader title="Button variants" />
      <div className="u-flex u-gap-2" style={{ flexWrap: 'wrap', marginBottom: 24 }}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="danger">Danger</Button>
      </div>

      <SectionHeader title="Card variants" />
      <div className="u-flex u-gap-3" style={{ marginBottom: 24 }}>
        <Card variant="default" style={{ flex: 1 }}>
          <strong>Default Card</strong>
          <p className="u-text-secondary">White background</p>
        </Card>
        <Card variant="silver" style={{ flex: 1 }}>
          <strong>Silver Card</strong>
          <p className="u-text-secondary">Muted background</p>
        </Card>
      </div>

      <SectionHeader title="Status badges" />
      <div className="u-flex u-gap-2" style={{ marginBottom: 24 }}>
        <StatusBadge variant="success" label="Active" />
        <StatusBadge variant="pending" label="Pending" />
        <StatusBadge variant="rejected" label="Rejected" />
        <StatusBadge variant="neutral" label="Neutral" />
      </div>

      <SectionHeader title="Progress & Avatar" />
      <Card style={{ marginBottom: 24 }}>
        <ProgressBar value={82.5} label="Occupancy" tone="success" />
        <Divider />
        <div className="u-flex u-gap-3 u-items-center">
          <Avatar name="Rahul Sharma" size="small" />
          <Avatar name="Tejas Patil" size="medium" />
          <Avatar name="Priya Kulkarni" size="large" />
        </div>
      </Card>

      <SectionHeader title="Statistics" />
      <div className="u-flex u-gap-2" style={{ marginBottom: 24 }}>
        <MetricCard label="Students" value="248" />
        <MetricCard label="Occupancy" value="82.5%" tone="success" />
      </div>
      <StatStrip
        items={[
          { label: 'active', value: '248', active: true },
          { label: 'check-in', value: '186' },
          { label: 'pending', value: '18', tone: 'warning' },
        ]}
      />

      <div style={{ marginTop: 24 }}>
        <SectionHeader title="Search & Filter" />
        <SearchBar value={search} onChange={setSearch} placeholder="Search students" />
        <div style={{ marginTop: 12 }}>
          <FilterBar
            activeValue={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'Pending', count: 3 },
              { value: 'approved', label: 'Approved' },
            ]}
          />
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <ActivityFeed
          title="Activity and feedback"
          items={[
            {
              icon: '🎓',
              title: 'Student admission',
              subtitle: 'New student registration',
              timestamp: '2h ago',
              trailing: <StatusBadge variant="success" label="Completed" />,
            },
          ]}
        />
      </div>

      <div style={{ marginTop: 24 }}>
        <SectionHeader title="LoadingState" />
        <LoadingState rows={2} />
      </div>

      <div style={{ marginTop: 24 }}>
        <SectionHeader title="EmptyState / ErrorState" />
        <Card>
          <EmptyState title="No requests yet" description="New requests will show up here." />
        </Card>
        <Card style={{ marginTop: 12 }}>
          <ErrorState onRetry={() => {}} />
        </Card>
      </div>
    </div>
  );
};

export default ComponentShowcasePage;
