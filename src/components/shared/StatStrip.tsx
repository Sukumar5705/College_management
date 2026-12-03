import React from 'react';
import { Card } from '../ui/Card';
import './StatStrip.css';

export interface StatStripItem {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'muted';
  active?: boolean;
}

export interface StatStripProps {
  items: StatStripItem[];
  /** show the label above the value (Operations dashboard look) */
  labelFirst?: boolean;
  className?: string;
}

/** Segmented statistics row — e.g. "248 active / 186 check-in / 18 pending". */
export const StatStrip: React.FC<StatStripProps> = ({ items, labelFirst = false, className = '' }) => (
  <div className={['stat-strip', labelFirst ? 'stat-strip--label-first' : '', className].filter(Boolean).join(' ')}>
    {items.map((item) => (
      <Card
        key={item.label}
        variant={item.active ? 'default' : 'silver'}
        padding="sm"
        className={`stat-strip__item ${item.active ? 'stat-strip__item--active' : ''}`}
      >
        <span className={`stat-strip__value stat-strip__value--${item.tone ?? 'default'}`}>{item.value}</span>
        <span className="stat-strip__label">{item.label}</span>
      </Card>
    ))}
  </div>
);

export default StatStrip;
