import React from 'react';
import { Outlet } from 'react-router-dom';
import '../styles/responsive.css';

/** Student detail/form screens (no bottom navigation) — Requests detail, Edit Profile, Facilities… */
export const StudentStackLayout: React.FC = () => (
  <div className="app-shell">
    <main className="app-content app-content--no-nav"><Outlet /></main>
  </div>
);
export default StudentStackLayout;
