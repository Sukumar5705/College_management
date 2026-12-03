import type { AttendanceRepository } from '../repositories/attendance.repository';
import type { FeesRepository } from '../repositories/fees.repository';
import type { MembershipRepository } from '../repositories/membership.repository';
import type { SeatingRepository } from '../repositories/seating.repository';
import { attendanceOverview } from '../../data/mock/attendance.mock';
import { feeAccount } from '../../data/mock/fees.mock';
import { membershipDetails } from '../../data/mock/memberships.mock';
import { buildSeatMap, seatingOverview } from '../../data/mock/seating.mock';
import { respond } from './latency';
export const attendanceMockRepository: AttendanceRepository = { getOverview: () => respond(attendanceOverview) };
export const feesMockRepository: FeesRepository = { getAccount: () => respond(feeAccount) };
export const membershipMockRepository: MembershipRepository = { getDetails: () => respond(membershipDetails) };
export const seatingMockRepository: SeatingRepository = {
  getOverview: () => respond(seatingOverview), getSeatMap: (o) => respond(buildSeatMap(!!o?.flat)),
};
