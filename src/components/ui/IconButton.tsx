import React from 'react';
import './IconButton.css';

export type IconButtonVariant = 'default' | 'dark' | 'muted';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /** Required: IconButton has no visible text, so an accessible name is mandatory. */
  'aria-label': string;
  showDot?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  variant = 'default',
  size = 'md',
  showDot = false,
  className = '',
  ...rest
}) => {
  const classes = ['icon-btn', `icon-btn--${variant}`, `icon-btn--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} {...rest}>
      {icon}
      {showDot && <span className="icon-btn__dot" aria-hidden="true" />}
    </button>
  );
};

export default IconButton;
