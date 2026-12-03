import type { DashboardRepository } from '../repositories/dashboard.repository';
import { operationsDashboard, ownerDashboard, staffHistory, studentDirectory, studentHome } from '../../data/mock/dashboard.mock';
import { respond } from './latency';
export const dashboardMockRepository: DashboardRepository = {
  getStudentHome: () => respond(studentHome), getOperations: () => respond(operationsDashboard), getOwner: () => respond(ownerDashboard),
  getHistory: () => respond(staffHistory), getStudentDirectory: () => respond(studentDirectory),
};
