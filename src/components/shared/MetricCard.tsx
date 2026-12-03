import React from 'react';
import { Card } from '../ui/Card';
import './MetricCard.css';

export interface MetricCardProps {
  label: string;
  value: string;
  caption?: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}

/** One metric with a value and label — reused across every dashboard. */
export const MetricCard: React.FC<MetricCardProps> = ({ label, value, caption, icon, tone = 'default', className = '' }) => (
  <Card variant="silver" padding="md" className={['metric-card', className].filter(Boolean).join(' ')}>
    {icon && <div className="metric-card__icon">{icon}</div>}
    <p className="metric-card__label">{label}</p>
    <p className={`metric-card__value metric-card__value--${tone}`}>{value}</p>
    {caption && <p className="metric-card__caption">{caption}</p>}
  </Card>
);

export default MetricCard;
