import { serviceMode } from './serviceMode';
import { adminMockRepository } from './mock/admin.mockRepository';
import { dashboardMockRepository } from './mock/dashboard.mockRepository';
import { staffMockRepository } from './mock/staff.mockRepository';
import { studentMockRepository } from './mock/student.mockRepository';
import { attendanceMockRepository, facilityTicketsMockRepository, feesMockRepository, membershipMockRepository, requestsMockRepository, seatingMockRepository } from './mock/student-views.mockRepositories';
import { createHttpRepositories } from './http/httpRepositories';

/** Repository set used by every page. Mock mode shares ONE in-memory database; HTTP mode talks to VITE_API_BASE_URL. */
const mock = {
  dashboard: dashboardMockRepository, student: studentMockRepository, attendance: attendanceMockRepository, fees: feesMockRepository, membership: membershipMockRepository,
  seating: seatingMockRepository, requests: requestsMockRepository, facilityTickets: facilityTicketsMockRepository, staff: staffMockRepository, admin: adminMockRepository,
};
export type Repositories = typeof mock;
export const repositories: Repositories = serviceMode === 'http' ? createHttpRepositories() : mock;
