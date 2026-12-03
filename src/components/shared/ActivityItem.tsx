import React from 'react';
import './ActivityItem.css';

export interface ActivityItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  timestamp: string; // pre-formatted relative time, e.g. "12m ago"
  trailing?: React.ReactNode; // badge, amount, download action, etc.
  className?: string;
}

/** One activity record — the single renderer used by every activity feed. */
export const ActivityItem: React.FC<ActivityItemProps> = ({ icon, title, subtitle, timestamp, trailing, className = '' }) => (
  <li className={['activity-item', className].filter(Boolean).join(' ')}>
    <span className="activity-item__icon">{icon}</span>
    <div className="activity-item__body">
      <div className="activity-item__top">
        <p className="activity-item__title">{title}</p>
        {trailing && <span className="activity-item__trailing">{trailing}</span>}
      </div>
      <div className="activity-item__bottom">
        <p className="activity-item__subtitle">{subtitle}</p>
        <span className="activity-item__time">{timestamp}</span>
      </div>
    </div>
  </li>
);

export default ActivityItem;
