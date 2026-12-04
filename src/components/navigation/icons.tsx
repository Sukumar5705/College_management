import type { ReactElement } from 'react';

/** Minimal inline icon set so BottomNavigation has no external icon dependency. */
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 };

export const NavIcons: Record<string, (p?: object) => ReactElement> = {
  home: (p?: object) => <svg {...base} {...p}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></svg>,
  calendar: (p?: object) => <svg {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  receipt: (p?: object) => <svg {...base} {...p}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" /><path d="M9 8h6M9 12h6" /></svg>,
  swap: (p?: object) => <svg {...base} {...p}><path d="M7 7h11l-3-3M17 17H6l3 3" /></svg>,
  more: (p?: object) => <svg {...base} {...p}><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></svg>,
  history: (p?: object) => <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>,
  users: (p?: object) => <svg {...base} {...p}><circle cx="9" cy="8" r="3" /><path d="M2 20c0-3.3 3-6 7-6s7 2.7 7 6M16 8a3 3 0 110-6M22 20c0-2.6-2-4.8-4.5-5.6" /></svg>,
  settings: (p?: object) => <svg {...base} {...p}><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 00-.2-1.6l2-1.6-2-3.4-2.3.9a7 7 0 00-2.8-1.6L13.3 2h-2.6l-.4 2.7a7 7 0 00-2.8 1.6l-2.3-.9-2 3.4 2 1.6A7 7 0 004.8 12c0 .5 0 1 .2 1.6l-2 1.6 2 3.4 2.3-.9c.8.7 1.8 1.3 2.8 1.6l.4 2.7h2.6l.4-2.7a7 7 0 002.8-1.6l2.3.9 2-3.4-2-1.6c.1-.5.2-1 .2-1.6z" /></svg>,
  dashboard: (p?: object) => <svg {...base} {...p}><rect x="3" y="3" width="8" height="8" /><rect x="13" y="3" width="8" height="5" /><rect x="13" y="12" width="8" height="9" /><rect x="3" y="14" width="8" height="7" /></svg>,
  finance: (p?: object) => <svg {...base} {...p}><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>,
  reports: (p?: object) => <svg {...base} {...p}><path d="M4 19V9M12 19V4M20 19v-6" /></svg>,
};

export type NavIconKey = string;

NavIcons.seat = (p?: object) => <svg {...base} {...p}><path d="M5 11V7a3 3 0 013-3h8a3 3 0 013 3v4M3 12a2 2 0 014 0v3h10v-3a2 2 0 014 0v6H3v-6zM6 18v2M18 18v2" /></svg>;
NavIcons.fees = NavIcons.receipt;

NavIcons.card = (p?: object) => <svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></svg>;
NavIcons.wrench = (p?: object) => <svg {...base} {...p}><path d="M14.7 6.3a4 4 0 005.4 5.4l-9.4 9.4a2.1 2.1 0 01-3-3l9.4-9.4a4 4 0 01-2.4-2.4z" /></svg>;
NavIcons.user = (p?: object) => <svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>;
NavIcons.qr = (p?: object) => <svg {...base} {...p}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v.01M14 20h3M20 17v4" /></svg>;
NavIcons.inbox = (p?: object) => <svg {...base} {...p}><path d="M3 13l3-8h12l3 8v6H3v-6z" /><path d="M3 13h5l1 3h6l1-3h5" /></svg>;
