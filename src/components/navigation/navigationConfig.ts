import type { NavIconKey } from './icons';

export interface NavigationItemConfig {
  key: string;
  label: string;
  path: string;
  icon: NavIconKey;
}

export const studentNavigation: NavigationItemConfig[] = [
  { key: 'home', label: 'Home', path: '/home', icon: 'home' },
  { key: 'attendance', label: 'Attendance', path: '/attendance', icon: 'calendar' },
  { key: 'fees', label: 'Fees', path: '/fees', icon: 'receipt' },
  { key: 'requests', label: 'Requests', path: '/requests', icon: 'swap' },
  { key: 'more', label: 'More', path: '/more', icon: 'more' },
];

export const operationsNavigation: NavigationItemConfig[] = [
  { key: 'home', label: 'Home', path: '/staff/dashboard', icon: 'home' },
  { key: 'history', label: 'History', path: '/staff/history', icon: 'history' },
  { key: 'students', label: 'Students', path: '/staff/students', icon: 'users' },
  { key: 'settings', label: 'Settings', path: '/staff/settings', icon: 'settings' },
];

export const ownerNavigation: NavigationItemConfig[] = [
  { key: 'home', label: 'Home', path: '/owner/dashboard', icon: 'dashboard' },
  { key: 'students', label: 'Students', path: '/owner/students', icon: 'users' },
  { key: 'seats', label: 'Seats', path: '/owner/seats', icon: 'seat' },
  { key: 'fees', label: 'Fees', path: '/owner/fees', icon: 'fees' },
  { key: 'more', label: 'More', path: '/owner/more', icon: 'more' },
];
