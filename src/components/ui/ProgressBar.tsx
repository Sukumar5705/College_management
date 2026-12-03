import React from 'react';
import './ProgressBar.css';

export type ProgressBarVariant = 'default' | 'compact' | 'large';

export interface ProgressBarProps {
  value: number; // 0-100
  variant?: ProgressBarVariant;
  label?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  variant = 'default',
  label,
  tone = 'default',
  className = '',
}) => {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={['progress', `progress--${variant}`, className].filter(Boolean).join(' ')}>
      {label && <span className="progress__label">{label}</span>}
      <div
        className="progress__track"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`progress__fill progress__fill--${tone}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
