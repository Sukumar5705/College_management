import React from 'react';
import { Link } from 'react-router-dom';

/** Shown for any unknown URL. Standalone (no role layout) because the role is unknown. */
export const NotFoundPage: React.FC = () => (
  <main style={{ maxWidth: 520, margin: '15vh auto', padding: 24, textAlign: 'center' }}>
    <h1 style={{ fontSize: 'var(--font-size-xl)' }}>Page not found</h1>
    <p className="note">That address does not match any screen in this app.</p>
    <p style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 16 }}><Link to="/home">Student</Link><Link to="/staff/dashboard">Staff</Link><Link to="/owner/dashboard">Owner</Link></p>
  </main>
);
export default NotFoundPage;
