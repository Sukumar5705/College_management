import React from 'react';
import './Card.css';

export type CardVariant = 'default' | 'silver' | 'outlined' | 'interactive';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  as?: 'div' | 'section' | 'article';
}

/**
 * Single shared surface primitive. Replaces the old SurfaceCard and every
 * page-local "white card" / "silver card" implementation.
 */
export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  as: Tag = 'div',
  className = '',
  children,
  ...rest
}) => {
  const classes = ['card', `card--${variant}`, `card--pad-${padding}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
};

export default Card;
