import type { StaffRepository, StaffTicket } from '../repositories/staff.repository';
import type { TicketRecord } from '../../data/contracts/admin';
import { session } from '../session';
import { call } from './latency';
import { db, TODAY } from './db';
import { addTicketMessage, admitStudent, assignSeat, assignTicket, checkInOrOut, collectPayment, decideRequest, getStaff, getStudent, getTicket, releaseSeat, setMaintenance, updateTicketStatus, getSeat } from './domain';
import { updateStaff } from './adminDomain';
import { seatMap } from './reports';

const me = () => getStaff(session.staffId);
const branch = () => me().branchId;
const inBranch = (studentId: string) => db.students.find((s) => s.id === studentId)?.branchId === branch();
const enrich = (t: TicketRecord): StaffTicket => ({ ...t, studentName: getStudent(t.studentId).fullName, assigneeName: db.staff.find((s) => s.id === t.assigneeId)?.fullName, branchName: db.branches.find((b) => b.id === t.branchId)!.name });

export const staffMockRepository: StaffRepository = {
  listStudents: () => call(() => db.students.filter((s) => s.branchId === branch())),
  getStudentProfile: (id) => call(() => { const st = getStudent(id); if (st.branchId !== branch()) getStudent('none'); return { student: st, dues: db.dues.filter((d) => d.studentId === id), payments: db.payments.filter((p) => p.studentId === id), checkIns: db.checkIns.filter((c) => c.studentId === id) }; }),
  getAdmissionOptions: () => call(() => ({ plans: db.plans.filter((p) => p.active).map((p) => ({ id: p.id, label: p.name, price: p.price })), shifts: ['Morning', 'Afternoon', 'Evening', 'Full Day'], availableSeats: db.seats.filter((s) => s.branchId === branch() && s.status === 'available').map((s) => s.code) })),
  admit: (input) => call(() => admitStudent({ ...input, branchId: branch() }), 500),
  listDues: () => call(() => db.dues.filter((d) => inBranch(d.studentId))),
  listPayments: () => call(() => db.payments.filter((p) => inBranch(p.studentId))),
  collectPayment: (input) => call(() => collectPayment(input), 500),
  listCheckIns: () => call(() => db.checkIns.filter((c) => c.checkIn.startsWith(TODAY) && inBranch(c.studentId))),
  checkIn: (identifier) => call(() => { const r = checkInOrOut(identifier); if (!inBranch(r.record.studentId)) throw new Error('Student belongs to another branch.'); return r; }, 300),
  listRequests: () => call(() => db.requests.filter((r) => inBranch(r.studentId))),
  decideRequest: (id, decision, note) => call(() => decideRequest(id, decision, note, me().fullName), 400),
  getSeatMap: () => call(() => seatMap(branch())),
  listUnseatedStudents: () => call(() => db.students.filter((s) => s.branchId === branch() && !s.seatCode)),
  assignSeat: (code, studentId) => call(() => assignSeat(code, studentId), 300),
  releaseSeat: (code) => call(() => releaseSeat(code, branch()), 300),
  setSeatMaintenance: (code, on) => call(() => { getSeat(code, branch()); setMaintenance(code, branch(), on); }, 200),
  listTickets: () => call(() => db.tickets.filter((t) => t.branchId === branch()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(enrich)),
  getTicket: (id) => call(() => enrich(getTicket(id))),
  assignTicket: (id, staffId) => call(() => { assignTicket(id, staffId); return enrich(getTicket(id)); }, 300),
  setTicketStatus: (id, status, note) => call(() => { updateTicketStatus(id, status, note); return enrich(getTicket(id)); }, 300),
  addTicketComment: (id, body) => call(() => { addTicketMessage(id, me().fullName, 'STAFF', body); return enrich(getTicket(id)); }, 300),
  listBranchStaff: () => call(() => db.staff.filter((s) => s.branchId === branch() && s.status === 'ACTIVE')),
  getProfile: () => call(() => ({ ...me(), branchName: db.branches.find((b) => b.id === branch())!.name })),
  updateProfile: (patch) => call(() => updateStaff(session.staffId, patch), 400),
  listActivity: () => call(() => db.activities.filter((a) => a.branchId === branch())),
};
