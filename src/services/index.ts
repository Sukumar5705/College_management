import { serviceMode } from './serviceMode';
import { dashboardMockRepository } from './mock/dashboard.mockRepository';
import { studentMockRepository } from './mock/student.mockRepository';
import { attendanceMockRepository, feesMockRepository, membershipMockRepository, seatingMockRepository } from './mock/simple.mockRepositories';
import { requestsMockRepository } from './mock/requests.mockRepository';
import { staffMockRepository } from './mock/staff.mockRepository';
import { facilityTicketsMockRepository } from './mock/facilityTickets.mockRepository';

/** Single access point for data. Pages/hooks import `repositories`, never fixtures. */
const mock = {
  dashboard: dashboardMockRepository, student: studentMockRepository, attendance: attendanceMockRepository, fees: feesMockRepository,
  membership: membershipMockRepository, seating: seatingMockRepository, requests: requestsMockRepository, facilityTickets: facilityTicketsMockRepository, staff: staffMockRepository,
};
if (serviceMode === 'http') console.warn('HTTP repositories are not implemented yet; falling back to mock repositories.');
export const repositories = mock;
