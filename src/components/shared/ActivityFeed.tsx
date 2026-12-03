import React from 'react';
import { ActivityItem } from './ActivityItem';
import type { ActivityItemProps } from './ActivityItem';
import { SectionHeader } from './SectionHeader';
import { EmptyState } from './EmptyState';
import './ActivityFeed.css';

export interface ActivityFeedProps {
  title?: string;
  items: ActivityItemProps[];
  onViewAll?: () => void;
  emptyMessage?: string;
  className?: string;
}

/** Collection of activity records. The only place a list of ActivityItem is rendered. */
export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  title = 'Recent Activity',
  items,
  onViewAll,
  emptyMessage = 'No recent activity yet.',
  className = '',
}) => (
  <div className={['activity-feed', className].filter(Boolean).join(' ')}>
    {title && <SectionHeader title={title} actionLabel={onViewAll ? 'View All' : undefined} onAction={onViewAll} />}
    {items.length === 0 ? (
      <EmptyState title={emptyMessage} />
    ) : (
      <ul className="activity-feed__list">
        {items.map((item, idx) => (
          <ActivityItem key={idx} {...item} />
        ))}
      </ul>
    )}
  </div>
);

export default ActivityFeed;
