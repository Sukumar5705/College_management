import React from 'react';
import './StatusBadge.css';

export type StatusVariant = 'success' | 'pending' | 'rejected' | 'warning' | 'neutral' | 'info';

export interface StatusBadgeProps {
  variant: StatusVariant;
  label: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ variant, label, className = '' }) => (
  <span className={['status-badge', `status-badge--${variant}`, className].filter(Boolean).join(' ')}>
    {label}
  </span>
);

export default StatusBadge;
