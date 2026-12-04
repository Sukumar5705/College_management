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

/** Desktop sidebar configurations. Every path below is an existing route. */
export interface SidebarItemConfig extends NavigationItemConfig { section?: string; }

export const studentSidebar: SidebarItemConfig[] = [
  { key: 'home', label: 'Home', path: '/home', icon: 'home', section: 'Main' },
  { key: 'attendance', label: 'Attendance', path: '/attendance', icon: 'calendar', section: 'Main' },
  { key: 'fees', label: 'Fees', path: '/fees', icon: 'receipt', section: 'Main' },
  { key: 'requests', label: 'Requests', path: '/requests', icon: 'swap', section: 'Main' },
  { key: 'membership', label: 'Membership', path: '/membership', icon: 'card', section: 'My Study Space' },
  { key: 'seats', label: 'Seat Selection', path: '/seats', icon: 'seat', section: 'My Study Space' },
  { key: 'facilities', label: 'Facilities', path: '/facilities', icon: 'wrench', section: 'My Study Space' },
  { key: 'profile', label: 'Edit Profile', path: '/profile/edit', icon: 'user', section: 'Account' },
];

export const operationsSidebar: SidebarItemConfig[] = [
  { key: 'dashboard', label: 'Dashboard', path: '/staff/dashboard', icon: 'dashboard', section: 'Overview' },
  { key: 'history', label: 'History', path: '/staff/history', icon: 'history', section: 'Overview' },
  { key: 'students', label: 'Students', path: '/staff/students', icon: 'users', section: 'Desk' },
  { key: 'fees', label: 'Collect Fees', path: '/staff/fees', icon: 'receipt', section: 'Desk' },
  { key: 'check-in', label: 'Check-in', path: '/staff/check-in', icon: 'qr', section: 'Desk' },
  { key: 'requests', label: 'Requests', path: '/staff/requests', icon: 'inbox', section: 'Desk' },
  { key: 'seats', label: 'Seats', path: '/staff/seats', icon: 'seat', section: 'Desk' },
  { key: 'settings', label: 'Settings', path: '/staff/settings', icon: 'settings', section: 'Account' },
];

export const ownerSidebar: SidebarItemConfig[] = [
  { key: 'dashboard', label: 'Dashboard', path: '/owner/dashboard', icon: 'dashboard', section: 'Business' },
  { key: 'students', label: 'Students', path: '/owner/students', icon: 'users', section: 'Business' },
  { key: 'seats', label: 'Seats', path: '/owner/seats', icon: 'seat', section: 'Business' },
  { key: 'fees', label: 'Fees', path: '/owner/fees', icon: 'fees', section: 'Business' },
  { key: 'more', label: 'More', path: '/owner/more', icon: 'more', section: 'Account' },
];
