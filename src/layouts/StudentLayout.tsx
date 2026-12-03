import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNavigation } from '../components/navigation/BottomNavigation';
import { studentNavigation } from '../components/navigation/navigationConfig';
import '../styles/responsive.css';

export const StudentLayout: React.FC = () => (
  <div className="app-shell">
    <main className="app-content">
      <Outlet />
    </main>
    <BottomNavigation items={studentNavigation} presentation="icon-label" activePill width="full" />
  </div>
);

export default StudentLayout;
