import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNavigation } from '../components/navigation/BottomNavigation';
import { SideNavigation } from '../components/navigation/SideNavigation';
import { TopHeader } from '../components/navigation/TopHeader';
import { APP_TODAY_LABEL } from '../data/mock/clock';
import { shellConfig, switchTargets } from './shellConfig';
import type { ShellRole } from './shellConfig';
import './shell.css';

const KEY = 'sidebar-collapsed';
const readPref = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export interface AppShellProps {
  role: ShellRole;
  /** false for detail/form screens that never showed the bottom navigation on phones */
  bottomNav?: boolean;
}

/**
 * Responsive application shell shared by Student, Staff and Owner.
 * ≥1024px: full sidebar · 768–1023px: compact sidebar · <768px: bottom navigation (original mobile UI).
 */
export const AppShell: React.FC<AppShellProps> = ({ role, bottomNav = true }) => {
  const cfg = shellConfig[role];
  const [collapsed, setCollapsed] = useState(readPref);
  const toggle = () => setCollapsed((c) => { const next = !c; try { localStorage.setItem(KEY, next ? '1' : '0'); } catch { /* storage unavailable */ } return next; });
  return (
    <div className={`web-shell web-shell--${role} ${collapsed ? 'web-shell--collapsed' : ''}`}>
      <SideNavigation items={cfg.sidebar} brand={cfg.brand} user={cfg.user} tone={cfg.tone} collapsed={collapsed} onToggleCollapsed={toggle}
        switchLinks={switchTargets.map((t) => ({ label: t.label, path: t.path, current: t.role === role }))} />
      <div className="web-main">
        <TopHeader context={cfg.context} dateLabel={APP_TODAY_LABEL} user={cfg.user} profilePath={cfg.profilePath} bell={cfg.bell} />
        <main className={`app-content ${bottomNav ? '' : 'app-content--no-nav'}`}><Outlet /></main>
      </div>
      {bottomNav && <BottomNavigation items={cfg.bottom.items} presentation={cfg.bottom.presentation} tone={cfg.tone} width={cfg.bottom.width} activePill />}
    </div>
  );
};
export default AppShell;
