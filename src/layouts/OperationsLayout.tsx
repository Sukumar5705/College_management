import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNavigation } from '../components/navigation/BottomNavigation';
import { operationsNavigation } from '../components/navigation/navigationConfig';
import '../styles/responsive.css';

export const OperationsLayout: React.FC = () => (
  <div className="app-shell">
    <main className="app-content">
      <Outlet />
    </main>
    <BottomNavigation items={operationsNavigation} presentation="active-label" activePill width="inline" />
  </div>
);

export default OperationsLayout;
