import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNavigation } from '../components/navigation/BottomNavigation';
import { ownerNavigation } from '../components/navigation/navigationConfig';
import '../styles/responsive.css';

export const OwnerLayout: React.FC = () => (
  <div className="app-shell">
    <main className="app-content">
      <Outlet />
    </main>
    <BottomNavigation items={ownerNavigation} presentation="icon-label" tone="accent" activePill width="full" />
  </div>
);

export default OwnerLayout;
