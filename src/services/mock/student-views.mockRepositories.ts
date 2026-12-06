import type { AttendanceRepository } from '../repositories/attendance.repository';
import type { FeesRepository } from '../repositories/fees.repository';
import type { MembershipRepository } from '../repositories/membership.repository';
import type { RequestsRepository } from '../repositories/requests.repository';
import type { SeatingRepository } from '../repositories/seating.repository';
import type { FacilityTicketsRepository } from '../repositories/facilityTickets.repository';
import { session } from '../session';
import { call } from './latency';
import { cancelRequest, collectPayment, createRequest, createTicket, getReceipt, addTicketMessage, getStudent, getRequest, getTicket, notFoundIf } from './domain';
import { db } from './db';
import { requestDetailFor, seatMap, seatingOverview, studentAttendance, studentFees, studentMembership, studentRequests, ticketDetailFor, ticketSummary } from './reports';

const sid = () => session.studentId;
export const attendanceMockRepository: AttendanceRepository = { getOverview: () => call(() => studentAttendance(sid())) };
export const membershipMockRepository: MembershipRepository = { getDetails: () => call(() => studentMembership(sid())) };
export const feesMockRepository: FeesRepository = {
  getAccount: () => call(() => studentFees(sid())),
  payDue: (dueId, method, amount) => call(() => { notFoundIf(db.dues.find((d) => d.id === dueId)?.studentId !== sid(), 'Invoice'); return collectPayment({ dueId, method, amount }); }, 900),
  getReceipt: (id) => call(() => { const p = getReceipt(id); notFoundIf(p.studentId !== sid(), 'Receipt'); return p; }),
};
export const seatingMockRepository: SeatingRepository = {
  getOverview: () => call(() => seatingOverview(sid())),
  getSeatMap: (o) => call(() => seatMap(getStudent(sid()).branchId, o?.room)),
  requestSeat: (code, reason) => call(() => { const r = createRequest(sid(), { type: 'SEAT_CHANGE', desiredSeat: code, reason }); return studentRequests(sid()).find((x) => x.id === r.id)!; }, 500),
};
export const requestsMockRepository: RequestsRepository = {
  list: () => call(() => studentRequests(sid())),
  get: (id) => call(() => { notFoundIf(getRequest(id).studentId !== sid(), 'Request'); return requestDetailFor(id); }),
  create: (input) => call(() => { const r = createRequest(sid(), input); return studentRequests(sid()).find((x) => x.id === r.id)!; }, 500),
  cancel: (id) => call(() => { notFoundIf(getRequest(id).studentId !== sid(), 'Request'); cancelRequest(id); }, 300),
};
export const facilityTicketsMockRepository: FacilityTicketsRepository = {
  getOverview: () => call(() => { const ts = db.tickets.filter((t) => t.studentId === sid()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); const br = db.branches.find((b) => b.id === getStudent(sid()).branchId)!;
    return { zone: `${br.name} • ${br.address}`, open: ts.filter((t) => t.status !== 'RESOLVED').length, resolved: ts.filter((t) => t.status === 'RESOLVED').length, tickets: ts.map(ticketSummary) }; }),
  get: (id) => call(() => { notFoundIf(getTicket(id).studentId !== sid(), 'Facility ticket'); return ticketDetailFor(id); }),
  create: (input) => call(() => ticketSummary(createTicket(sid(), input)), 500),
  addMessage: (id, body) => call(() => { notFoundIf(getTicket(id).studentId !== sid(), 'Facility ticket'); addTicketMessage(id, getStudent(sid()).fullName, 'STUDENT', body); return ticketDetailFor(id); }, 300),
};
