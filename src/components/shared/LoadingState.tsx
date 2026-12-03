import React from 'react';
import { Skeleton } from '../ui/Skeleton';
import './StateBlocks.css';

export interface LoadingStateProps {
  rows?: number;
  variant?: 'list' | 'card' | 'inline';
}

export const LoadingState: React.FC<LoadingStateProps> = ({ rows = 3, variant = 'list' }) => {
  if (variant === 'inline') {
    return <Skeleton variant="text" width={80} />;
  }
  return (
    <div className="state-block state-block--loading">
      {Array.from({ length: rows }).map((_, idx) => (
        <Skeleton key={idx} variant={variant === 'card' ? 'card' : 'text'} className="state-block__skeleton-row" />
      ))}
    </div>
  );
};

export default LoadingState;
