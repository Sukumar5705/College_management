import React from 'react';
import './Skeleton.css';

export type SkeletonVariant = 'text' | 'card' | 'avatar';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ variant = 'text', width, height, className = '' }) => (
  <span
    className={['skeleton', `skeleton--${variant}`, className].filter(Boolean).join(' ')}
    style={{ width, height }}
    aria-hidden="true"
  />
);

export default Skeleton;
