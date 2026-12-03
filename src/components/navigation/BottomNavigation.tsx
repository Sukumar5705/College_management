import React from 'react';
import { NavLink } from 'react-router-dom';
import { NavIcons } from './icons';
import type { NavigationItemConfig } from './navigationConfig';
import './BottomNavigation.css';

export interface BottomNavigationProps {
  items: NavigationItemConfig[];
  /** icon-label (Student/Owner), icon-only (compact), active-label (icon-only, label on the active pill — Operations) */
  presentation?: 'icon-label' | 'icon-only' | 'active-label';
  activePill?: boolean;
  /** colour of the active pill */
  tone?: 'dark' | 'accent';
  width?: 'full' | 'inline';
  className?: string;
}

/** One configurable bottom navigation for Student, Operations and Owner layouts. */
export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  items, presentation = 'icon-label', activePill = true, tone = 'dark', width = 'full', className = '',
}) => (
  <nav
    aria-label="Primary"
    className={['bottom-nav', `bottom-nav--${width}`, `bottom-nav--${presentation}`, `bottom-nav--${tone}`, className].filter(Boolean).join(' ')}
  >
    {items.map((item) => {
      const Icon = NavIcons[item.icon];
      return (
        <NavLink
          key={item.key}
          to={item.path}
          aria-label={item.label}
          className={({ isActive }) => ['bottom-nav__item', isActive && activePill ? 'bottom-nav__item--active' : ''].filter(Boolean).join(' ')}
        >
          {({ isActive }) => (
            <>
              <span className="bottom-nav__icon">{Icon()}</span>
              {(presentation === 'icon-label' || (presentation === 'active-label' && isActive)) && <span className="bottom-nav__label">{item.label}</span>}
            </>
          )}
        </NavLink>
      );
    })}
  </nav>
);
export default BottomNavigation;
