import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, GraduationCap } from 'lucide-react';
import { NavIcons } from './icons';
import type { SidebarItemConfig } from './navigationConfig';
import { Avatar } from '../ui/Avatar';
import './SideNavigation.css';

export interface SideNavigationProps {
  items: SidebarItemConfig[];
  brand: { title: string; subtitle: string };
  user: { name: string; role: string };
  /** colour of the active item */
  tone?: 'dark' | 'accent';
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** links to the other experiences (demo only — there is no authentication yet) */
  switchLinks?: { label: string; path: string; current: boolean }[];
}

/** Desktop / tablet sidebar. Role-specific items come from navigationConfig. */
export const SideNavigation: React.FC<SideNavigationProps> = ({ items, brand, user, tone = 'dark', collapsed, onToggleCollapsed, switchLinks }) => {
  const sections = items.reduce<Record<string, SidebarItemConfig[]>>((acc, i) => { (acc[i.section ?? ''] ??= []).push(i); return acc; }, {});
  return (
    <aside className={`sidenav sidenav--${tone} ${collapsed ? 'sidenav--collapsed' : ''}`} aria-label="Sidebar">
      <div className="sidenav__brand">
        <span className="sidenav__logo"><GraduationCap size={20} /></span>
        <div className="sidenav__brand-text"><b>{brand.title}</b><small>{brand.subtitle}</small></div>
      </div>
      <nav className="sidenav__nav" aria-label="Primary">
        {Object.entries(sections).map(([name, list]) => (
          <div key={name} className="sidenav__group">
            {name && <p className="sidenav__section">{name}</p>}
            {list.map((item) => {
              const Icon = NavIcons[item.icon];
              return (
                <NavLink key={item.key} to={item.path} title={item.label} className={({ isActive }) => `sidenav__item ${isActive ? 'sidenav__item--active' : ''}`}>
                  <span className="sidenav__icon">{Icon()}</span><span className="sidenav__label">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="sidenav__footer">
        {switchLinks && (
          <div className="sidenav__switch">
            <p className="sidenav__section">Demo views</p>
            <div>{switchLinks.map((l) => <NavLink key={l.label} to={l.path} className={`sidenav__chip ${l.current ? 'sidenav__chip--on' : ''}`}>{l.label}</NavLink>)}</div>
          </div>
        )}
        <div className="sidenav__user"><Avatar name={user.name} size="small" /><div className="sidenav__user-text"><b>{user.name}</b><small>{user.role}</small></div></div>
        <button type="button" className="sidenav__collapse" onClick={onToggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-pressed={collapsed}>
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}<span className="sidenav__label">Collapse</span>
        </button>
      </div>
    </aside>
  );
};
export default SideNavigation;
