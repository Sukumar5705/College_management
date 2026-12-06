import type { ActivityEntry, TicketRecord } from '../../data/contracts/admin';
import type { TicketCategory, TicketStatus } from '../../data/contracts/facility-ticket';
import type { NewRequestInput } from '../../data/contracts/request';
import type { AdmissionInput, CollectInput, DeskDue, DeskPayment, StaffRequest, StaffStudent } from '../../data/contracts/staff';
import { statusOf } from '../../data/mock/seed';
import { addDays, daysBetween } from '../../utils/date';
import { conflict, db, invalid, nowIso, notFound, TODAY } from './db';

/* ---------- lookups ---------- */
export const getStudent = (id: string): StaffStudent => db.students.find((s) => s.id === id) ?? notFound('Student');
export const getBranch = (id: string) => db.branches.find((b) => b.id === id) ?? notFound('Branch');
export const getStaff = (id: string) => db.staff.find((s) => s.id === id) ?? notFound('Staff member');
export const getSeat = (code: string, branchId: string) => db.seats.find((s) => s.code === code && s.branchId === branchId) ?? notFound(`Seat ${code}`);
export const getDue = (id: string) => db.dues.find((d) => d.id === id) ?? notFound('Invoice');
export const getRequest = (id: string) => db.requests.find((r) => r.id === id) ?? notFound('Request');
export const getTicket = (id: string) => db.tickets.find((t) => t.id === id) ?? notFound('Facility ticket');
export const branchOf = (studentId: string) => getStudent(studentId).branchId;

export const logActivity = (a: Omit<ActivityEntry, 'id' | 'at'>) => { db.activities.unshift({ ...a, id: `act-${db.seq.activity++}`, at: nowIso() }); };
export const refreshStatus = (s: StaffStudent) => { s.status = statusOf(s.validTill); };

/* ---------- students ---------- */
export function admitStudent(input: AdmissionInput): StaffStudent {
  const branchId = input.branchId ?? 'br-main';
  const plan = db.plans.find((p) => p.id === input.planId && p.active) ?? invalid('Choose an active membership plan.');
  if (!input.fullName.trim()) invalid('Full name is required.');
  if (!/^\+?[0-9 ]{10,14}$/.test(input.phone.trim())) invalid('Enter a valid phone number.');
  if (db.students.some((x) => x.phone === input.phone)) conflict('A student with this phone number already exists.');
  const seat = getSeat(input.seatCode, branchId);
  if (seat.status !== 'available') conflict(`Seat ${input.seatCode} is no longer available.`);
  const n = db.seq.student++;
  const st: StaffStudent = { id: `stu-${n}`, code: `STU-${n}`, fullName: input.fullName.trim(), phone: input.phone, email: input.email.trim(), seatCode: input.seatCode, plan: plan.name, shift: input.shift,
    status: 'ACTIVE', joinedOn: TODAY, cycleStart: TODAY, validTill: addDays(TODAY, plan.durationDays - 1), branchId };
  db.students.unshift(st); seat.status = 'occupied'; seat.studentId = st.id;
  db.dues.unshift({ id: `due-${db.seq.due++}`, kind: 'ADMISSION', studentId: st.id, studentName: st.fullName, seatCode: st.seatCode, title: 'First-month Membership', amount: plan.price, paidAmount: 0, balance: plan.price, dueDate: TODAY, status: 'PENDING' });
  logActivity({ kind: 'admission', title: st.fullName, subtitle: `New Admission • ${st.shift} Slot`, badge: `Desk ${st.seatCode}`, branchId, studentId: st.id });
  return st;
}
export function updateStudent(id: string, patch: Partial<Pick<StaffStudent, 'fullName' | 'email' | 'altPhone' | 'dob' | 'gender' | 'address' | 'examFocus'>>): StaffStudent {
  const st = getStudent(id);
  if (patch.fullName !== undefined && patch.fullName.trim().length < 2) invalid('Full name is required.');
  if (patch.email !== undefined && !/^\S+@\S+\.\S+$/.test(patch.email)) invalid('Enter a valid email address.');
  Object.assign(st, patch); return st;
}

/* ---------- fees ---------- */
export const balanceOf = (d: DeskDue) => d.amount - d.paidAmount;
export function collectPayment(input: CollectInput): DeskPayment {
  const due = getDue(input.dueId);
  if (due.status === 'PAID') conflict('This invoice is already paid.');
  const amount = input.amount ?? due.balance;
  if (!Number.isInteger(amount) || amount <= 0) invalid('Enter a valid amount.');
  if (amount > due.balance) invalid(`Amount exceeds the outstanding balance of ₹${due.balance}.`);
  due.paidAmount += amount; due.balance = balanceOf(due); if (due.balance === 0) due.status = 'PAID';
  const st = getStudent(due.studentId);
  if (due.status === 'PAID' && due.kind === 'RENEWAL') {
    const days = db.plans.find((p) => p.name === st.plan)?.durationDays ?? 30;
    db.membershipHistory.unshift({ id: `mh-${db.seq.mhist++}-${st.id}`, studentId: st.id, planName: st.plan, startDate: st.cycleStart, endDate: st.validTill });
    const start = st.validTill < TODAY ? TODAY : addDays(st.validTill, 1);
    st.cycleStart = start; st.validTill = addDays(start, days - 1);
  }
  refreshStatus(st);
  const pay: DeskPayment = { id: `pay-${db.seq.payment++}`, studentId: st.id, studentName: st.fullName, dueId: due.id, title: due.title, amount, method: input.method, receiptNo: `RCP-${db.seq.receipt++}`, paidAt: nowIso(), note: input.note?.trim() || undefined, simulated: true, status: 'CONFIRMED' };
  db.payments.unshift(pay);
  logActivity({ kind: 'payment', title: st.fullName, subtitle: `${due.title} • Receipt #${pay.receiptNo.slice(4)}`, amount, branchId: st.branchId, studentId: st.id });
  return pay;
}
export const getReceipt = (paymentId: string) => db.payments.find((p) => p.id === paymentId) ?? notFound('Receipt');

/* ---------- attendance ---------- */
export function checkInOrOut(identifier: string): { action: 'IN' | 'OUT'; record: (typeof db.checkIns)[number] } {
  const q = identifier.trim().toLowerCase();
  if (!q) invalid('Enter a student code, phone number or seat.');
  const st = db.students.find((x) => x.code.toLowerCase() === q || x.phone === identifier.trim() || x.seatCode?.toLowerCase() === q || x.id === q) ?? notFound(`Student “${identifier.trim()}”`);
  const todays = db.checkIns.filter((c) => c.studentId === st.id && c.checkIn.slice(0, 10) === TODAY);
  const open = todays.find((c) => !c.checkOut);
  if (open) { open.checkOut = nowIso(); logActivity({ kind: 'checkin', title: st.fullName, subtitle: 'Checked out', badge: st.seatCode, branchId: st.branchId, studentId: st.id }); return { action: 'OUT', record: open }; }
  if (todays.length) conflict(`${st.fullName} has already completed today's session.`);
  if (st.status === 'EXPIRED') conflict(`${st.fullName}'s membership has expired. Collect the fee before check-in.`);
  const record = { id: `ci-${db.seq.checkIn++}`, studentId: st.id, studentName: st.fullName, seatCode: st.seatCode, checkIn: nowIso() };
  db.checkIns.unshift(record);
  logActivity({ kind: 'checkin', title: st.fullName, subtitle: 'Checked in', badge: st.seatCode, branchId: st.branchId, studentId: st.id });
  return { action: 'IN', record };
}

/* ---------- seating ---------- */
export function assignSeat(code: string, studentId: string) {
  const st = getStudent(studentId), seat = getSeat(code, st.branchId);
  if (seat.status !== 'available') conflict(`Seat ${code} is not available.`);
  if (st.seatCode) conflict(`${st.fullName} already has seat ${st.seatCode}. Release it first.`);
  seat.status = 'occupied'; seat.studentId = st.id; st.seatCode = code;
  logActivity({ kind: 'swap', title: st.fullName, subtitle: 'Seat allocated by desk', badge: code, branchId: st.branchId, studentId: st.id });
}
export function releaseSeat(code: string, branchId: string) {
  const seat = getSeat(code, branchId);
  if (seat.status !== 'occupied') conflict('Only an occupied seat can be released.');
  const st = db.students.find((s) => s.id === seat.studentId); if (st) st.seatCode = undefined;
  seat.status = 'available'; seat.studentId = undefined;
}
export function setMaintenance(code: string, branchId: string, on: boolean) {
  const seat = getSeat(code, branchId);
  if (seat.status === 'occupied') conflict('Release the student before marking the seat for maintenance.');
  seat.status = on ? 'maintenance' : 'available';
}

/* ---------- requests ---------- */
const TYPE_LABEL = { SEAT_CHANGE: 'Seat Change', PAUSE: 'Pause Membership', VACATE: 'Vacate Desk', SHIFT_CHANGE: 'Shift Change' } as const;
export const requestTypeLabel = (t: keyof typeof TYPE_LABEL) => TYPE_LABEL[t];
export function createRequest(studentId: string, input: NewRequestInput): StaffRequest {
  const st = getStudent(studentId);
  if (!input.reason.trim()) invalid('Please give a reason for the request.');
  if (db.requests.some((r) => r.studentId === studentId && r.type === input.type && r.status === 'PENDING_REVIEW')) conflict('You already have a pending request of this type.');
  let toValue: string | undefined, summary: string = TYPE_LABEL[input.type];
  if (input.type === 'SEAT_CHANGE') {
    const code = input.desiredSeat.match(/[A-Z]+-?\d+/)?.[0].replace('-', '') ?? invalid('Enter the seat you would like, e.g. A6.');
    if (!st.seatCode) invalid('You do not have a seat to change from.');
    if (code === st.seatCode) invalid('Choose a different seat.');
    if (getSeat(code, st.branchId).status !== 'available') conflict(`Seat ${code} is not available.`);
    toValue = code; summary = `${st.seatCode} → ${code}`;
  }
  const n = db.seq.request++, at = nowIso();
  const r: StaffRequest = { id: `req-${n}`, code: `REQ-2026-${n}`, studentId, studentName: st.fullName, seatCode: st.seatCode, type: input.type, summary, reason: input.reason.trim(), status: 'PENDING_REVIEW', submittedAt: at, toValue, events: [{ label: 'Submitted', at, by: `${st.fullName} (Student)` }] };
  db.requests.unshift(r);
  logActivity({ kind: input.type === 'PAUSE' ? 'pause' : 'swap', title: st.fullName, subtitle: `${TYPE_LABEL[input.type]} request submitted`, badge: summary, branchId: st.branchId, studentId });
  return r;
}
export function cancelRequest(id: string) {
  const r = getRequest(id); if (r.status !== 'PENDING_REVIEW') conflict('Only pending requests can be cancelled.');
  r.status = 'CANCELLED'; r.events.push({ label: 'Cancelled', at: nowIso(), by: `${r.studentName} (Student)` });
}
export function decideRequest(id: string, decision: 'APPROVED' | 'REJECTED', note: string, byName = 'Desk Operator'): StaffRequest {
  const r = getRequest(id), st = getStudent(r.studentId);
  if (r.status !== 'PENDING_REVIEW') conflict('This request was already decided.');
  if (decision === 'REJECTED' && !note.trim()) invalid('Add a reason when rejecting a request.');
  if (decision === 'APPROVED') {
    if (r.type === 'SEAT_CHANGE' && r.toValue) {
      const target = getSeat(r.toValue, st.branchId);
      if (target.status !== 'available') conflict(`Requested seat ${r.toValue} is no longer available.`);
      if (st.seatCode) { const old = getSeat(st.seatCode, st.branchId); old.status = 'available'; old.studentId = undefined; }
      target.status = 'occupied'; target.studentId = st.id; st.seatCode = r.toValue;
    } else if (r.type === 'SHIFT_CHANGE' && r.toValue) st.shift = r.toValue;
    else if (r.type === 'VACATE' && st.seatCode) releaseSeat(st.seatCode, st.branchId);
  }
  r.status = decision; r.decisionNote = note.trim() || undefined;
  r.events.push({ label: decision === 'APPROVED' ? 'Approved' : 'Rejected', at: nowIso(), by: byName, note: r.decisionNote });
  logActivity({ kind: r.type === 'PAUSE' ? 'pause' : 'swap', title: st.fullName, subtitle: `${TYPE_LABEL[r.type]} request ${decision.toLowerCase()}`, badge: r.summary, branchId: st.branchId, studentId: st.id });
  return r;
}

/* ---------- facility tickets ---------- */
export function createTicket(studentId: string, input: { category: TicketCategory; location: string; description: string; priority: 'High' | 'Normal' }): TicketRecord {
  const st = getStudent(studentId);
  if (input.description.trim().length < 5) invalid('Describe the issue (at least 5 characters).');
  const n = db.seq.ticket++, at = nowIso();
  const t: TicketRecord = { id: `tk-${n}`, number: n, studentId, branchId: st.branchId, title: input.description.trim().slice(0, 32), category: input.category, status: 'OPEN', priority: input.priority,
    location: input.location, description: input.description.trim(), createdAt: at, events: [{ label: 'Submitted', at, note: 'Ticket logged via Student App' }], messages: [] };
  db.tickets.unshift(t);
  logActivity({ kind: 'facility', title: st.fullName, subtitle: `Facility issue reported • ${t.title}`, branchId: st.branchId, studentId });
  return t;
}
const NEXT: Record<TicketStatus, TicketStatus[]> = { OPEN: ['IN_PROGRESS', 'RESOLVED'], IN_PROGRESS: ['RESOLVED', 'OPEN'], RESOLVED: ['IN_PROGRESS'] };
export function assignTicket(ticketId: string, staffId: string) {
  const t = getTicket(ticketId), s = getStaff(staffId);
  if (s.branchId !== t.branchId) conflict('Assign a staff member from the same branch.');
  if (s.status !== 'ACTIVE') conflict('That staff member is inactive.');
  t.assigneeId = s.id; t.events.push({ label: 'Assigned', at: nowIso(), note: `Assigned to ${s.fullName}`, chip: s.fullName });
  if (t.status === 'OPEN') { t.status = 'IN_PROGRESS'; t.events.push({ label: 'In Progress', at: nowIso(), note: 'Technician assigned' }); }
}
export function updateTicketStatus(ticketId: string, status: TicketStatus, note = '') {
  const t = getTicket(ticketId);
  if (status === t.status) return;
  if (!NEXT[t.status].includes(status)) conflict(`A ticket cannot move from ${t.status} to ${status}.`);
  if (status === 'RESOLVED' && !note.trim()) invalid('Add a resolution note to resolve the ticket.');
  t.status = status; const at = nowIso();
  if (status === 'RESOLVED') { t.resolvedAt = at; t.resolutionNote = note.trim(); } else t.resolvedAt = undefined;
  t.events.push({ label: status === 'RESOLVED' ? 'Resolved' : status === 'IN_PROGRESS' ? 'In Progress' : 'Reopened', at, note: note.trim() || 'Status updated by staff' });
}
export function addTicketMessage(ticketId: string, author: string, role: 'STUDENT' | 'STAFF', body: string) {
  const t = getTicket(ticketId); if (!body.trim()) invalid('Write a message first.');
  t.messages.push({ author, role, at: nowIso(), body: body.trim() }); return t;
}
export const daysLeft = (validTill: string) => Math.max(0, daysBetween(TODAY, validTill));

/** Throws NOT_FOUND when `condition` is true (used to hide other students' records from the student role). */
export const notFoundIf = (condition: boolean, what: string) => { if (condition) notFound(what); };
