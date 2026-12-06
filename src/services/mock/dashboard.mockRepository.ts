import type { DashboardRepository } from '../repositories/dashboard.repository';
import { session } from '../session';
import { call } from './latency';
import { getStaff } from './domain';
import { activityFor, opsDashboard, ownerDashboard, studentHome } from './reports';

export const dashboardMockRepository: DashboardRepository = {
  getStudentHome: () => call(() => studentHome(session.studentId)),
  getOperations: () => { const s = getStaff(session.staffId); return call(() => opsDashboard(s.branchId, s.fullName)); },
  getOwner: (f) => call(() => ownerDashboard(f ?? {}, session.ownerName)),
  getHistory: () => { const s = getStaff(session.staffId); return call(() => activityFor(s.branchId)); },
};
