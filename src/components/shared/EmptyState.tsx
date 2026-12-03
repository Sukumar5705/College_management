import React from 'react';
import './StateBlocks.css';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, actionLabel, onAction }) => (
  <div className="state-block">
    <div className="state-block__icon state-block__icon--empty">{icon ?? '🗂️'}</div>
    <p className="state-block__title">{title}</p>
    {description && <p className="state-block__description">{description}</p>}
    {actionLabel && (
      <button type="button" className="state-block__action" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
