import type { NavigationItemConfig, SidebarItemConfig } from '../components/navigation/navigationConfig';
import { operationsNavigation, operationsSidebar, ownerNavigation, ownerSidebar, studentNavigation, studentSidebar } from '../components/navigation/navigationConfig';

export type ShellRole = 'student' | 'staff' | 'owner';

export interface ShellConfig {
  brand: { title: string; subtitle: string };
  user: { name: string; role: string };
  context: string;
  profilePath: string;
  bell?: { path: string; label: string; dot?: boolean };
  tone: 'dark' | 'accent';
  sidebar: SidebarItemConfig[];
  bottom: { items: NavigationItemConfig[]; presentation: 'icon-label' | 'active-label'; width: 'full' | 'inline' };
}

/** Everything role-specific about the application shell lives here, so layouts stay identical. */
export const shellConfig: Record<ShellRole, ShellConfig> = {
  student: {
    brand: { title: 'Abhyasika', subtitle: 'Student Portal' }, user: { name: 'Rahul Sharma', role: 'Student' }, context: 'Main Branch (FC Road, Pune)',
    profilePath: '/profile/edit', bell: { path: '/facilities', label: 'Facility tickets', dot: true }, tone: 'dark', sidebar: studentSidebar,
    bottom: { items: studentNavigation, presentation: 'icon-label', width: 'full' },
  },
  staff: {
    brand: { title: 'Study Hub', subtitle: 'Desk Operations' }, user: { name: 'Tejas Patil', role: 'Desk Operator' }, context: 'Main Branch • Ground Floor',
    profilePath: '/staff/settings', bell: { path: '/staff/requests', label: 'Pending requests', dot: true }, tone: 'dark', sidebar: operationsSidebar,
    bottom: { items: operationsNavigation, presentation: 'active-label', width: 'inline' },
  },
  owner: {
    brand: { title: 'Abhyasika', subtitle: 'Owner Console' }, user: { name: 'Meera Kulkarni', role: 'Owner' }, context: 'All branches',
    profilePath: '/owner/more', tone: 'accent', sidebar: ownerSidebar,
    bottom: { items: ownerNavigation, presentation: 'icon-label', width: 'full' },
  },
};

export const switchTargets: { role: ShellRole; label: string; path: string }[] = [
  { role: 'student', label: 'Student', path: '/home' }, { role: 'staff', label: 'Staff', path: '/staff/dashboard' }, { role: 'owner', label: 'Owner', path: '/owner/dashboard' },
];
