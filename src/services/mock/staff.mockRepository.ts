import type { StaffRepository } from '../repositories/staff.repository';
import type { SeatCell, SeatMap } from '../../data/contracts/seating';
import type { StaffStudent } from '../../data/contracts/staff';
import { admissionOptions } from '../../data/mock/staff.mock';
import { APP_TODAY } from '../../data/mock/clock';
import { addDays } from '../../utils/date';
import { respond } from './latency';
import { nowIso, pushActivity, seq, store } from './staffStore';

const fail = (message: string) => Promise.reject(new Error(message));
const student = (id: string) => store.students.find((x) => x.id === id);


export const staffMockRepository: StaffRepository = {
  listStudents: () => respond(store.students),
  getStudentProfile: (id) => {
    const st = student(id); if (!st) return fail('Student not found');
    return respond({ student: st, dues: store.dues.filter((d) => d.studentId === id), payments: store.payments.filter((p) => p.studentId === id), checkIns: store.checkIns.filter((c) => c.studentId === id) });
  },
  getAdmissionOptions: () => respond({ ...admissionOptions, availableSeats: store.seats.filter((x) => x.status === 'available').map((x) => x.code) }),
  admit: (input) => {
    const seat = store.seats.find((x) => x.code === input.seatCode);
    if (!seat || seat.status !== 'available') return fail(`Seat ${input.seatCode} is no longer available.`);
    if (store.students.some((x) => x.phone === input.phone)) return fail('A student with this phone number already exists.');
    const plan = admissionOptions.plans.find((x) => x.id === input.planId)!;
    const n = seq.student++;
    const st: StaffStudent = { id: `stu-${1000 + n}`, code: `STU-${1000 + n}`, fullName: input.fullName.trim(), phone: input.phone, email: input.email.trim(), seatCode: input.seatCode, plan: plan.label, shift: input.shift, status: 'ACTIVE', joinedOn: APP_TODAY, validTill: addDays(APP_TODAY, 30) };
    store.students.unshift(st); seat.status = 'occupied'; seat.studentId = st.id;
    store.dues.unshift({ id: `due-${seq.due++}`, studentId: st.id, studentName: st.fullName, seatCode: st.seatCode, title: 'First-month Membership', amount: plan.price, dueDate: APP_TODAY, status: 'PENDING' });
    store.admissions++;
    pushActivity({ kind: 'admission', title: st.fullName, subtitle: `New Admission • ${st.shift} Slot`, badge: `Desk ${st.seatCode}` });
    return respond(st, 500);
  },
  listDues: () => respond(store.dues),
  listPayments: () => respond(store.payments),
  collectPayment: ({ dueId, method, note }) => {
    const due = store.dues.find((d) => d.id === dueId);
    if (!due) return fail('Invoice not found.');
    if (due.status === 'PAID') return fail('This invoice is already paid.');
    due.status = 'PAID'; store.duesPaid++;
    const st = student(due.studentId); if (st && st.status === 'EXPIRED') { st.status = 'ACTIVE'; st.validTill = addDays(APP_TODAY, 30); }
    const pay = { id: `pay-${seq.payment++}`, studentId: due.studentId, studentName: due.studentName, dueId, title: due.title, amount: due.amount, method, receiptNo: `RCP-${seq.receipt++}`, paidAt: nowIso(), note: note?.trim() || undefined };
    store.payments.unshift(pay);
    pushActivity({ kind: 'payment', title: due.studentName, subtitle: `${due.title} • Receipt #${pay.receiptNo.slice(4)}`, amount: due.amount });
    return respond(pay, 500);
  },
  listCheckIns: () => respond(store.checkIns),
  checkIn: (identifier) => {
    const q = identifier.trim().toLowerCase();
    if (!q) return fail('Enter a student code, phone number or seat.');
    const st = store.students.find((x) => x.code.toLowerCase() === q || x.phone === q || x.seatCode?.toLowerCase() === q || x.id === q);
    if (!st) return fail(`No student found for “${identifier.trim()}”.`);
    const open = store.checkIns.find((c) => c.studentId === st.id && !c.checkOut);
    if (open) { open.checkOut = nowIso(); pushActivity({ kind: 'checkin', title: st.fullName, subtitle: 'Checked out', badge: st.seatCode }); return respond({ action: 'OUT' as const, record: open }, 300); }
    if (st.status === 'EXPIRED') return fail(`${st.fullName}'s membership has expired. Collect the fee before check-in.`);
    const record = { id: `ci-${seq.checkIn++}`, studentId: st.id, studentName: st.fullName, seatCode: st.seatCode, checkIn: nowIso() };
    store.checkIns.unshift(record); store.checkInsMade++;
    pushActivity({ kind: 'checkin', title: st.fullName, subtitle: 'Checked in', badge: st.seatCode });
    return respond({ action: 'IN' as const, record }, 300);
  },
  listRequests: () => respond(store.requests),
  decideRequest: (id, decision, note) => {
    const r = store.requests.find((x) => x.id === id);
    if (!r) return fail('Request not found.');
    if (r.status !== 'PENDING_REVIEW') return fail('This request was already decided.');
    if (decision === 'REJECTED' && !note.trim()) return fail('Add a reason when rejecting a request.');
    r.status = decision; r.decisionNote = note.trim() || undefined;
    pushActivity({ kind: r.type === 'PAUSE' ? 'pause' : 'swap', title: r.studentName, subtitle: `${r.type.replace('_', ' ').toLowerCase()} request ${decision.toLowerCase()}`, badge: r.summary });
    return respond(r, 400);
  },
  getSeatMap: () => {
    const cells = (row: string): SeatCell[] => store.seats.filter((x) => x.code.startsWith(row)).map((x) => ({ kind: 'seat', code: x.code, status: x.status }));
    const count = (s: string) => store.seats.filter((x) => x.status === s).length;
    const map: SeatMap = {
      hallId: 'hall-a', hallName: 'Study Hall A', floor: 'Ground Floor', columns: Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, '0')),
      rows: 'ABCD'.split('').map((id) => ({ id, cells: cells(id) })),
      totals: { occupied: count('occupied'), reserved: count('reserved'), available: count('available'), maintenance: count('maintenance'), capacity: store.seats.length },
    };
    return respond(map);
  },
  listUnseatedStudents: () => respond(store.students.filter((x) => !x.seatCode)),
  assignSeat: (code, studentId) => {
    const seat = store.seats.find((x) => x.code === code), st = student(studentId);
    if (!seat || !st) return fail('Seat or student not found.');
    if (seat.status !== 'available') return fail(`Seat ${code} is not available.`);
    if (st.seatCode) return fail(`${st.fullName} already has seat ${st.seatCode}. Release it first.`);
    seat.status = 'occupied'; seat.studentId = st.id; st.seatCode = code;
    pushActivity({ kind: 'swap', title: st.fullName, subtitle: 'Seat allocated by desk', badge: code });
    return respond(undefined, 300);
  },
  releaseSeat: (code) => {
    const seat = store.seats.find((x) => x.code === code);
    if (!seat || seat.status !== 'occupied') return fail('Only an occupied seat can be released.');
    const st = seat.studentId ? student(seat.studentId) : undefined; if (st) st.seatCode = undefined;
    seat.status = 'available'; seat.studentId = undefined;
    return respond(undefined, 300);
  },
  setSeatMaintenance: (code, on) => {
    const seat = store.seats.find((x) => x.code === code);
    if (!seat) return fail('Seat not found.');
    if (seat.status === 'occupied') return fail('Release the student before marking the seat for maintenance.');
    seat.status = on ? 'maintenance' : 'available';
    return respond(undefined, 200);
  },
};
