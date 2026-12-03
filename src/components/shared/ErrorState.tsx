import React from 'react';
import './StateBlocks.css';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  description = 'Please try again.',
  onRetry,
}) => (
  <div className="state-block">
    <div className="state-block__icon state-block__icon--error">⚠️</div>
    <p className="state-block__title">{title}</p>
    <p className="state-block__description">{description}</p>
    {onRetry && (
      <button type="button" className="state-block__action" onClick={onRetry}>
        Retry
      </button>
    )}
  </div>
);

export default ErrorState;
