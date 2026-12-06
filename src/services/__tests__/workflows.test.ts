import { beforeEach, describe, expect, it } from 'vitest';
import { repositories } from '../index';
import { db, DomainError, resetDb } from '../mock/db';
import * as d from '../mock/domain';
import * as r from '../mock/reports';
import { createBranch, createStaff, savePlan } from '../mock/adminDomain';

const code = (fn: () => unknown) => { try { fn(); } catch (e) { return e instanceof DomainError ? e.code : 'OTHER'; } return 'NONE'; };
beforeEach(() => resetDb());

describe('invalid ids never return another record', () => {
  it('student / request / ticket / seat / invoice', () => {
    expect(code(() => d.getStudent('nope'))).toBe('NOT_FOUND');
    expect(code(() => d.getRequest('req-0'))).toBe('NOT_FOUND');
    expect(code(() => d.getTicket('tk-0'))).toBe('NOT_FOUND');
    expect(code(() => d.getSeat('Z99', 'br-main'))).toBe('NOT_FOUND');
    expect(code(() => d.getDue('due-0'))).toBe('NOT_FOUND');
  });
  it('a student cannot open someone else’s request through the student repository', async () => {
    await expect(repositories.requests.get('req-1101')).rejects.toThrow(/not found/i);
    await expect(repositories.facilityTickets.get('tk-1046')).rejects.toThrow(/not found/i);
  });
});

describe('Workflow 1 — admission', () => {
  const input = { fullName: 'Test Student', phone: '9000000001', email: 't@example.com', planId: 'monthly', shift: 'Morning', seatCode: 'A5' };
  it('creates connected records visible to staff and owner', () => {
    const before = r.ownerDashboard({}, 'Owner').enrolled.count;
    const st = d.admitStudent(input);
    expect(db.seats.find((s) => s.code === 'A5' && s.branchId === 'br-main')).toMatchObject({ status: 'occupied', studentId: st.id });
    expect(db.dues.some((x) => x.studentId === st.id && x.kind === 'ADMISSION' && x.balance === 1800)).toBe(true);
    expect(r.ownerStudents({ q: 'Test Student' })).toHaveLength(1);
    expect(r.ownerDashboard({}, 'Owner').enrolled.count).toBe(before + 1);
  });
  it('rejects duplicate phone, taken seat and bad phone', () => {
    d.admitStudent(input);
    expect(code(() => d.admitStudent({ ...input, seatCode: 'A6' }))).toBe('CONFLICT');
    expect(code(() => d.admitStudent({ ...input, phone: '9000000002' }))).toBe('CONFLICT');
    expect(code(() => d.admitStudent({ ...input, phone: '12', seatCode: 'A6' }))).toBe('VALIDATION_ERROR');
  });
});

describe('Workflow 3 — payments', () => {
  it('handles partial then full payment, updates all views, never double counts', () => {
    const collectedBefore = r.collectedIn('30d', 'br-main'), outBefore = r.outstandingOf('stu-1001');
    expect(outBefore).toBe(2500);
    const p1 = d.collectPayment({ dueId: 'due-1', method: 'UPI', amount: 1000 });
    expect(d.getDue('due-1')).toMatchObject({ paidAmount: 1000, balance: 1500, status: 'PENDING' });
    expect(r.outstandingOf('stu-1001')).toBe(1500);
    d.collectPayment({ dueId: 'due-1', method: 'CASH' });
    expect(d.getDue('due-1')).toMatchObject({ balance: 0, status: 'PAID' });
    expect(r.collectedIn('30d', 'br-main')).toBe(collectedBefore + 2500);
    expect(r.studentFees('stu-1001').payments[0].receiptRef).toMatch(/^RCP-/);
    expect(d.getReceipt(p1.id).simulated).toBe(true);
    expect(code(() => d.collectPayment({ dueId: 'due-1', method: 'CASH' }))).toBe('CONFLICT');
  });
  it('rejects amounts above the balance and renews the membership once fully paid', () => {
    expect(code(() => d.collectPayment({ dueId: 'due-1', method: 'CASH', amount: 99999 }))).toBe('VALIDATION_ERROR');
    const end = d.getStudent('stu-1001').validTill;
    d.collectPayment({ dueId: 'due-1', method: 'UPI' });
    expect(d.getStudent('stu-1001').validTill > end).toBe(true);
    expect(r.studentMembership('stu-1001').history.length).toBeGreaterThan(2);
  });
});

describe('Workflow 4 — attendance', () => {
  it('computes the rate from records and reflects a staff check-in', () => {
    const base = r.attendanceStats('stu-1001');
    expect(base).toMatchObject({ eligible: 5, late: 1, absent: 1, present: 3, rate: 80 });
    d.checkInOrOut('STU-1001');
    expect(r.attendanceStats('stu-1001').eligible).toBe(6);
    expect(r.studentAttendance('stu-1001').days.find((x) => x.date === '2026-10-06')?.status).toMatch(/present|late/);
    expect(d.checkInOrOut('STU-1001').action).toBe('OUT');
    expect(code(() => d.checkInOrOut('STU-1001'))).toBe('CONFLICT');
    expect(r.ownerDashboard({}, 'O').attendance.checkedIn).toBeGreaterThan(0);
  });
  it('blocks expired memberships and unknown students', () => {
    expect(code(() => d.checkInOrOut('STU-1005'))).toBe('CONFLICT');
    expect(code(() => d.checkInOrOut('STU-9999'))).toBe('NOT_FOUND');
  });
});

describe('Workflow 5 — seats and requests', () => {
  it('prevents double allocation and maintenance on occupied seats', () => {
    expect(code(() => d.assignSeat('A1', 'stu-1010'))).toBe('CONFLICT');
    d.assignSeat('A5', 'stu-1010');
    expect(code(() => d.assignSeat('A6', 'stu-1010'))).toBe('CONFLICT');
    expect(code(() => d.setMaintenance('A5', 'br-main', true))).toBe('CONFLICT');
    d.releaseSeat('A5', 'br-main');
    expect(d.getStudent('stu-1010').seatCode).toBeUndefined();
  });
  it('seat request is pending until staff approve; approval moves the seat for every role', () => {
    const pending = db.requests.find((x) => x.id === 'req-1042')!;
    expect(pending).toMatchObject({ status: 'PENDING_REVIEW', toValue: 'A6' });
    expect(d.getStudent('stu-1001').seatCode).toBe('A1');
    expect(code(() => d.createRequest('stu-1001', { type: 'SEAT_CHANGE', desiredSeat: 'A5', reason: 'again' }))).toBe('CONFLICT');
    const occupiedBefore = r.seatCounts('br-main').occupied;
    d.decideRequest('req-1042', 'APPROVED', 'ok');
    expect(d.getStudent('stu-1001').seatCode).toBe('A6');
    expect(r.seatCounts('br-main').occupied).toBe(occupiedBefore);
    expect(r.seatMap('br-main').rows.flatMap((x) => x.cells).find((c) => c.code === 'A1')).toMatchObject({ status: 'available' });
    expect(r.requestDetailFor('req-1042').timeline[2].at).toMatch(/Approved/);
    expect(r.studentHome('stu-1001').seat.code).toBe('A6');
  });
  it('a new student request appears in the staff queue and can be cancelled', () => {
    const req = d.createRequest('stu-1002', { type: 'PAUSE', desiredSeat: '', reason: 'Exam leave' });
    expect(db.requests.filter((x) => x.status === 'PENDING_REVIEW' && d.branchOf(x.studentId) === 'br-main').some((x) => x.id === req.id)).toBe(true);
    expect(code(() => d.createRequest('stu-1002', { type: 'PAUSE', desiredSeat: '', reason: 'dup' }))).toBe('CONFLICT');
    d.cancelRequest(req.id);
    expect(d.getRequest(req.id).status).toBe('CANCELLED');
    expect(code(() => d.cancelRequest(req.id))).toBe('CONFLICT');
  });
  it('rejection needs a reason; an unavailable target blocks approval; decided requests are final', () => {
    expect(code(() => d.decideRequest('req-1042', 'REJECTED', ''))).toBe('VALIDATION_ERROR');
    d.assignSeat('A6', 'stu-1010');
    expect(code(() => d.decideRequest('req-1042', 'APPROVED', ''))).toBe('CONFLICT');
    d.decideRequest('req-1042', 'REJECTED', 'Seat taken');
    expect(r.requestDetailFor('req-1042').status).toBe('REJECTED');
    expect(code(() => d.decideRequest('req-1031', 'APPROVED', ''))).toBe('CONFLICT');
  });
});

describe('Workflow 6 — facility tickets', () => {
  it('flows student → staff → owner with valid transitions', () => {
    const t = d.createTicket('stu-1001', { category: 'wifi', location: 'Room A', description: 'Wi-Fi is down at my desk', priority: 'High' });
    const open0 = r.facilityReport().open;
    expect(open0).toBeGreaterThan(0);
    expect(code(() => d.assignTicket(t.id, 'staff-004'))).toBe('CONFLICT');
    d.assignTicket(t.id, 'staff-003');
    expect(d.getTicket(t.id).status).toBe('IN_PROGRESS');
    expect(code(() => d.updateTicketStatus(t.id, 'RESOLVED', ''))).toBe('VALIDATION_ERROR');
    d.addTicketMessage(t.id, 'Rajeev M.', 'STAFF', 'Fixed the router');
    d.updateTicketStatus(t.id, 'RESOLVED', 'Router restarted');
    const detail = r.ticketDetailFor(t.id);
    expect(detail.status).toBe('RESOLVED');
    expect(detail.messages[detail.messages.length - 1]?.role).toBe('ADMIN');
    expect(r.facilityReport().resolved).toBeGreaterThan(2);
    expect(code(() => d.updateTicketStatus(t.id, 'OPEN'))).toBe('CONFLICT');
  });
  it('requires a real description', () => { expect(code(() => d.createTicket('stu-1001', { category: 'other', location: 'x', description: 'a', priority: 'Normal' }))).toBe('VALIDATION_ERROR'); });
});

describe('owner analytics reconcile with source records', () => {
  it('capacity, occupancy and dues add up', () => {
    const dash = r.ownerDashboard({ branchId: 'all', period: '30d' }, 'Owner');
    expect(dash.occupancy.capacity).toBe(db.seats.length);
    expect(dash.occupancy.occupied).toBe(db.seats.filter((s) => s.status === 'occupied').length);
    expect(r.capacityReport().rooms.reduce((a, x) => a + x.capacity, 0)).toBe(db.seats.length);
    expect(dash.dues.total).toBe(db.dues.filter((x) => x.status !== 'PAID').reduce((a, x) => a + x.balance, 0));
    expect(dash.branches.reduce((a, b) => a + b.outstanding, 0)).toBe(dash.dues.total);
    expect(r.financeReport({ period: '30d' }).collected).toBe(dash.collection.total);
    expect(db.students.filter((s) => s.seatCode).length).toBe(db.seats.filter((s) => s.status === 'occupied').length);
  });
  it('branch filter scopes figures', () => {
    expect(r.ownerDashboard({ branchId: 'br-kothrud' }, 'O').occupancy.capacity).toBe(20);
    expect(r.ownerStudents({ branchId: 'br-baner' }).every((s) => s.branchId === 'br-baner')).toBe(true);
  });
  it('branch / staff / plan validation and creation', () => {
    expect(code(() => createBranch({ name: 'ab', code: 'X', address: '' }))).toBe('VALIDATION_ERROR');
    const b = createBranch({ name: 'New Branch', code: 'PUN-NB', address: 'Somewhere', seatCount: 10 });
    expect(r.branchSummary(b.id).capacity).toBe(10);
    expect(code(() => createBranch({ name: 'New Branch', code: 'PUN-NB', address: '' }))).toBe('CONFLICT');
    expect(createStaff({ fullName: 'New Person', role: 'MANAGER', phone: '1', email: 'a@b.co', branchId: b.id }).status).toBe('ACTIVE');
    expect(code(() => savePlan(null, { name: 'Bad', price: 0, durationDays: 30, seatType: 'x', features: [] }))).toBe('VALIDATION_ERROR');
  });
});

describe('student profile persists in the shared store', () => {
  it('updates and validates', async () => {
    await repositories.student.update({ address: 'New address 1' });
    expect((await repositories.staff.getStudentProfile('stu-1001')).student.address).toBe('New address 1');
    await expect(repositories.student.update({ email: 'bad' })).rejects.toThrow(/email/i);
  });
});
