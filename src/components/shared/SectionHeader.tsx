import React from 'react';
import './SectionHeader.css';

export interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, actionLabel, onAction, className = '' }) => (
  <div className={['section-header', className].filter(Boolean).join(' ')}>
    <h2 className="section-header__title">{title}</h2>
    {actionLabel && (
      <button type="button" className="section-header__action" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);

export default SectionHeader;
