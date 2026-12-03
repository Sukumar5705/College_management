import React from 'react';
import './Divider.css';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const Divider: React.FC<DividerProps> = ({ orientation = 'horizontal', className = '' }) => (
  <div className={['divider', `divider--${orientation}`, className].filter(Boolean).join(' ')} role="separator" />
);

export default Divider;
