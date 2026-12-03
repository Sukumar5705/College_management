import React from 'react';
import './Avatar.css';

export type AvatarSize = 'small' | 'medium' | 'large';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '');
  return initials.join('') || '?';
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'medium', className = '' }) => {
  const classes = ['avatar', `avatar--${size}`, className].filter(Boolean).join(' ');
  if (src) {
    return <img className={classes} src={src} alt={name} />;
  }
  return (
    <span className={classes} aria-label={name} role="img">
      {getInitials(name)}
    </span>
  );
};

export default Avatar;
