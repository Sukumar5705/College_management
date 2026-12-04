import type { DashboardRepository } from '../repositories/dashboard.repository';
import { operationsDashboard, ownerDashboard, staffHistory, studentHome } from '../../data/mock/dashboard.mock';
import { respond } from './latency';
import { store } from './staffStore';

export const dashboardMockRepository: DashboardRepository = {
  getStudentHome: () => respond(studentHome),
  /** Stats are derived from the live desk store, so admissions/check-ins/requests show up here. */
  getOperations: () => respond({
    ...operationsDashboard,
    stats: { active: operationsDashboard.stats.active + store.admissions, present: operationsDashboard.stats.present + store.checkInsMade, pending: Math.max(0, operationsDashboard.stats.pending - store.duesPaid) },
    pendingRequests: store.requests.filter((r) => r.status === 'PENDING_REVIEW').length,
    occupied: operationsDashboard.occupied + store.admissions,
    activity: [...store.activity, ...operationsDashboard.activity].slice(0, 3),
  }),
  getOwner: () => respond(ownerDashboard),
  getHistory: () => respond([...store.activity, ...staffHistory]),
};
