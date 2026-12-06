import type { ActivityEntry, BranchRecord, MembershipHistoryRecord, MembershipPlan, StaffMember, TicketRecord } from '../contracts/admin';
import type { CheckInRecord, DeskDue, DeskPayment, DeskSeat, StaffRequest, StaffStudent } from '../contracts/staff';
import { addDays } from '../../utils/date';
import { APP_TODAY } from './clock';

export const CURRENT_STUDENT_ID = 'stu-1001';
export const CURRENT_STAFF_ID = 'staff-001';
export const MAIN = 'br-main';

export const branches: BranchRecord[] = [
  { id: MAIN, name: 'Main Branch', code: 'PUN-FC', address: 'FC Road, Pune', status: 'ACTIVE', openedOn: '2022-06-01' },
  { id: 'br-kothrud', name: 'Kothrud Branch', code: 'PUN-KT', address: 'Paud Road, Kothrud, Pune', status: 'ACTIVE', openedOn: '2024-01-15' },
  { id: 'br-baner', name: 'Baner Branch', code: 'PUN-BN', address: 'Baner Road, Pune', status: 'ACTIVE', openedOn: '2025-04-10' },
];
export const staffMembers: StaffMember[] = [
  { id: CURRENT_STAFF_ID, fullName: 'Tejas Patil', role: 'DESK_OPERATOR', phone: '+91 98220 11001', email: 'tejas@abhyasika.example', branchId: MAIN, status: 'ACTIVE', joinedOn: '2023-02-01', notifyRequests: true, notifyDues: true },
  { id: 'staff-002', fullName: 'V. Deshmukh', role: 'MANAGER', phone: '+91 98220 11002', email: 'deshmukh@abhyasika.example', branchId: MAIN, status: 'ACTIVE', joinedOn: '2022-06-01', notifyRequests: true, notifyDues: false },
  { id: 'staff-003', fullName: 'Rajeev M.', role: 'FACILITIES', phone: '+91 98220 11003', email: 'rajeev@abhyasika.example', branchId: MAIN, status: 'ACTIVE', joinedOn: '2023-07-12', notifyRequests: false, notifyDues: false },
  { id: 'staff-004', fullName: 'Anita Kale', role: 'DESK_OPERATOR', phone: '+91 98220 11004', email: 'anita@abhyasika.example', branchId: 'br-kothrud', status: 'ACTIVE', joinedOn: '2024-01-20', notifyRequests: true, notifyDues: true },
  { id: 'staff-005', fullName: 'Sunil Jadhav', role: 'DESK_OPERATOR', phone: '+91 98220 11005', email: 'sunil@abhyasika.example', branchId: 'br-baner', status: 'INACTIVE', joinedOn: '2025-05-01', notifyRequests: false, notifyDues: false },
];
export const plans: MembershipPlan[] = [
  { id: 'monthly', name: 'Monthly', price: 1800, durationDays: 30, seatType: 'Standard', features: ['Fixed desk', 'Wi-Fi', 'Locker on request'], active: true },
  { id: 'monthly-ac', name: 'Monthly AC', price: 2500, durationDays: 30, seatType: 'Air Conditioned', features: ['Fixed desk in AC hall', 'Wi-Fi', 'Locker'], active: true },
  { id: 'full-day', name: 'Full Day', price: 3000, durationDays: 30, seatType: 'Air Conditioned', features: ['24-hour access', 'Wi-Fi', 'Locker'], active: true },
  { id: 'quarterly', name: 'Quarterly (retired)', price: 6500, durationDays: 90, seatType: 'Standard', features: ['Fixed desk', 'Wi-Fi'], active: false },
];
export const shifts = ['Morning', 'Afternoon', 'Evening', 'Full Day'];

const NAMES: [string, string | undefined, string, string, string, string, string][] = [
  // fullName, seat, plan, shift, branch, validTill, (spare)
  ['Rahul Sharma', 'A1', 'Monthly AC', 'Morning', MAIN, '2026-10-28', ''], ['Priya Kulkarni', 'A2', 'Monthly', 'Morning', MAIN, '2026-10-30', ''],
  ['Amit Shinde', 'A3', 'Full Day', 'Full Day', MAIN, '2026-10-10', ''], ['Rohan Deshmukh', 'B1', 'Full Day', 'Full Day', MAIN, '2026-11-05', ''],
  ['Sneha Joshi', 'B2', 'Monthly', 'Morning', MAIN, '2026-09-28', ''], ['Aman Joshi', 'C2', 'Monthly', 'Evening', MAIN, '2026-10-20', ''],
  ['Priya Shah', 'C3', 'Monthly AC', 'Afternoon', MAIN, '2026-10-11', ''], ['Vikram Rao', 'D1', 'Full Day', 'Full Day', MAIN, '2026-11-12', ''],
  ['Neha Patil', 'D2', 'Monthly', 'Morning', MAIN, '2026-10-25', ''], ['Karan Mehta', undefined, 'Monthly', 'Evening', MAIN, '2026-10-31', ''],
  ['Isha Kulkarni', undefined, 'Monthly AC', 'Morning', MAIN, '2026-11-02', ''],
];
const OTHER: [string, string, string, string, string, string][] = [
  ['Siddharth Nair', 'K1', 'Monthly', 'Morning', 'br-kothrud', '2026-10-22'], ['Pooja Bhosale', 'K2', 'Monthly AC', 'Full Day', 'br-kothrud', '2026-10-09'],
  ['Harsh Gupta', 'K3', 'Monthly', 'Evening', 'br-kothrud', '2026-11-08'], ['Divya Menon', 'K5', 'Full Day', 'Full Day', 'br-kothrud', '2026-09-30'],
  ['Mihir Apte', 'N1', 'Monthly AC', 'Morning', 'br-baner', '2026-10-27'], ['Tanvi Jain', 'N2', 'Monthly', 'Afternoon', 'br-baner', '2026-10-12'],
  ['Yash Pawar', 'N4', 'Monthly', 'Morning', 'br-baner', '2026-11-15'], ['Kavya Iyer', 'N6', 'Monthly AC', 'Evening', 'br-baner', '2026-10-06'],
];
export const statusOf = (validTill: string): StaffStudent['status'] => (validTill < APP_TODAY ? 'EXPIRED' : validTill <= addDays(APP_TODAY, 7) ? 'EXPIRING' : 'ACTIVE');

const mk = (id: string, code: string, n: number, fullName: string, seatCode: string | undefined, plan: string, shift: string, branchId: string, validTill: string): StaffStudent => ({
  id, code, fullName, phone: `98${String(76500000 + n * 1111).padStart(8, '0')}`, email: `${fullName.split(' ')[0].toLowerCase()}@example.com`, seatCode, plan, shift,
  status: statusOf(validTill), joinedOn: '2026-08-01', cycleStart: addDays(validTill, -28), validTill, branchId,
});
export const students: StaffStudent[] = [
  ...NAMES.map((r, i) => mk(`stu-${1001 + i}`, `STU-${1001 + i}`, i + 1, r[0], r[1], r[2], r[3], r[4], r[5])),
  ...OTHER.map((r, i) => mk(`stu-${2001 + i}`, `STU-${2001 + i}`, 20 + i, r[0], r[1], r[2], r[3], r[4], r[5])),
];
students[0] = { ...students[0], altPhone: '+91 94220 18293', dob: '2003-08-12', gender: 'Male', address: 'Flat 402, Shivneri Residency, Pune, Maharashtra 411041', examFocus: 'UPSC Civil Services (IAS/IPS)', phone: '+91 98765 43242', email: 'rahul@example.com' };
export const examOptions = ['UPSC Civil Services (IAS/IPS)', 'MPSC', 'JEE / NEET', 'Banking & SSC', 'CA / CS', 'Other'];

const nm = (id: string) => students.find((x) => x.id === id)!.fullName;
export const seats: DeskSeat[] = [
  ...'ABCD'.split('').flatMap((r) => Array.from({ length: 10 }, (_, i) => ({ code: `${r}${i + 1}`, branchId: MAIN, room: 'Study Hall A' }))),
  ...Array.from({ length: 20 }, (_, i) => ({ code: `K${i + 1}`, branchId: 'br-kothrud', room: 'Hall K1' })),
  ...Array.from({ length: 24 }, (_, i) => ({ code: `N${i + 1}`, branchId: 'br-baner', room: 'Hall N1' })),
].map((s) => {
  const owner = students.find((st) => st.seatCode === s.code);
  const status = owner ? 'occupied' : ['A4', 'C4', 'D9', 'K9', 'N9'].includes(s.code) ? 'reserved' : ['B5', 'C8', 'K7', 'N12', 'N13'].includes(s.code) ? 'maintenance' : 'available';
  return { ...s, status, studentId: owner?.id } as DeskSeat;
});

const due = (n: number, sid: string, amount: number, dueDate: string, status: DeskDue['status'], kind: DeskDue['kind'] = 'RENEWAL', title = 'Monthly Membership'): DeskDue =>
  ({ id: `due-${n}`, kind, studentId: sid, studentName: nm(sid), seatCode: students.find((x) => x.id === sid)?.seatCode, title, amount, paidAmount: 0, balance: amount, dueDate, status });
export const dues: DeskDue[] = [
  due(1, 'stu-1001', 2500, '2026-10-10', 'PENDING'), due(2, 'stu-1003', 1800, '2026-10-04', 'OVERDUE'), due(3, 'stu-1005', 1800, '2026-10-03', 'OVERDUE'),
  due(4, 'stu-1007', 2500, '2026-10-11', 'PENDING'), due(5, 'stu-1006', 1800, '2026-10-12', 'PENDING'),
  due(6, 'stu-2002', 2500, '2026-10-09', 'PENDING'), due(7, 'stu-2004', 3000, '2026-09-30', 'OVERDUE'), due(8, 'stu-2006', 1800, '2026-10-12', 'PENDING'),
];

/** Paid history: every student has a September payment, most have one in early October. */
let payN = 1;
export const payments: DeskPayment[] = [];
const pay = (sid: string, amount: number, day: string, method: DeskPayment['method'], title: string, time = '10:00') => {
  const n = payN++; payments.push({ id: `pay-${n}`, studentId: sid, studentName: nm(sid), title, amount, method, receiptNo: `RCP-${400 + n}`, paidAt: `${day}T${time}`, simulated: true, status: 'CONFIRMED' });
};
students.forEach((st, i) => {
  const price = st.plan === 'Monthly' ? 1800 : st.plan === 'Monthly AC' ? 2500 : 3000;
  pay(st.id, price, `2026-09-0${1 + (i % 5)}`, i % 2 ? 'UPI' : 'CASH', 'September Membership Fee');
  if (i % 3 !== 0 && !dues.some((d) => d.studentId === st.id) && st.status !== 'EXPIRED') pay(st.id, price, `2026-10-0${1 + (i % 5)}`, 'UPI', 'October Membership Fee');
});
pay('stu-1002', 1800, APP_TODAY, 'CASH', 'Monthly Membership', '09:10'); pay('stu-1004', 3000, APP_TODAY, 'UPI', 'Monthly Membership', '08:40');
export const membershipHistory: MembershipHistoryRecord[] = students.flatMap((st) => [
  { id: `mh-${st.id}-2`, studentId: st.id, planName: st.plan, startDate: addDays(st.cycleStart, -30), endDate: addDays(st.cycleStart, -1) },
  { id: `mh-${st.id}-1`, studentId: st.id, planName: st.plan, startDate: addDays(st.cycleStart, -60), endDate: addDays(st.cycleStart, -31) },
]);

/** Attendance history: 1–5 Oct for active/expiring students (a deterministic few absences/late arrivals), plus two check-ins today. */
let ciN = 1;
export const checkIns: CheckInRecord[] = [];
students.filter((s) => s.seatCode).forEach((st, i) => {
  for (let d = 1; d <= 5; d++) {
    const absent = st.id === 'stu-1001' ? d === 4 : (i + d) % 7 === 0;
    if (absent || st.status === 'EXPIRED') continue;
    const late = st.id === 'stu-1001' ? d === 2 : (i + d) % 5 === 0;
    const inT = late ? '09:40' : `08:${String(5 + ((i * 3 + d) % 20)).padStart(2, '0')}`;
    checkIns.push({ id: `ci-${ciN++}`, studentId: st.id, studentName: st.fullName, seatCode: st.seatCode, checkIn: `2026-10-0${d}T${inT}`, checkOut: `2026-10-0${d}T${late ? '13:30' : '12:02'}` });
  }
});
checkIns.push({ id: `ci-${ciN++}`, studentId: 'stu-1002', studentName: 'Priya Kulkarni', seatCode: 'A2', checkIn: `${APP_TODAY}T08:02` });
checkIns.push({ id: `ci-${ciN++}`, studentId: 'stu-1004', studentName: 'Rohan Deshmukh', seatCode: 'B1', checkIn: `${APP_TODAY}T08:15`, checkOut: `${APP_TODAY}T11:40` });
export const nextCheckInSeq = ciN;

const ev = (label: string, at: string, by: string, note?: string) => ({ label, at, by, note });
const rq = (n: number, sid: string, type: StaffRequest['type'], summary: string, reason: string, at: string, toValue?: string, status: StaffRequest['status'] = 'PENDING_REVIEW', decision?: string): StaffRequest => ({
  id: `req-${n}`, code: `REQ-2026-${n}`, studentId: sid, studentName: nm(sid), seatCode: students.find((x) => x.id === sid)?.seatCode, type, summary, reason, status, submittedAt: at, toValue,
  decisionNote: decision, events: [ev('Submitted', at, `${nm(sid)} (Student)`), ...(status !== 'PENDING_REVIEW' ? [ev(status === 'APPROVED' ? 'Approved' : 'Rejected', at.slice(0, 10) + 'T16:00', 'Desk Operator', decision)] : [])],
});
export const requests: StaffRequest[] = [
  rq(1042, 'stu-1001', 'SEAT_CHANGE', 'A1 → A6', 'Would like a quieter location.', '2026-10-06T09:42', 'A6'),
  rq(1031, 'stu-1001', 'PAUSE', '10 days (exam prep hold)', 'Exam preparation.', '2026-09-02T10:00', undefined, 'APPROVED', 'Study leave logged'),
  rq(1020, 'stu-1001', 'VACATE', 'Desk release', 'Moved to another desk.', '2026-08-28T10:00', undefined, 'APPROVED', 'Clearance completed'),
  rq(1011, 'stu-1001', 'SHIFT_CHANGE', 'Morning → Evening', 'Prefer evenings.', '2026-07-16T10:00', 'Evening', 'REJECTED', 'Evening slots full'),
  rq(1101, 'stu-1003', 'SEAT_CHANGE', 'A3 → C5', 'Prefer a quieter corner near the window.', '2026-10-05T10:11', 'C5'),
  rq(1102, 'stu-1007', 'PAUSE', '5 days (exam leave)', 'Appearing for state exam from 12 Oct.', '2026-10-04T10:12'),
  rq(1103, 'stu-1008', 'SHIFT_CHANGE', 'Full Day → Evening', 'Started a part-time job.', '2026-10-06T10:13', 'Evening'),
];

const tk = (n: number, sid: string, category: TicketRecord['category'], title: string, status: TicketRecord['status'], location: string, description: string, createdAt: string, priority: 'High' | 'Normal' = 'Normal', assigneeId?: string): TicketRecord => {
  const branchId = students.find((x) => x.id === sid)!.branchId;
  return { id: `tk-${n}`, number: n, studentId: sid, branchId, title, category, status, priority, location, description, assigneeId, createdAt, resolvedAt: status === 'RESOLVED' ? createdAt.slice(0, 10) + 'T17:00' : undefined,
    resolutionNote: status === 'RESOLVED' ? 'Issue fixed and verified.' : undefined,
    events: [{ label: 'Submitted', at: createdAt, note: 'Ticket logged via Student App' }, ...(status !== 'OPEN' ? [{ label: 'In Progress', at: createdAt.slice(0, 10) + 'T10:05', note: 'Technician assigned', chip: 'Facilities team' }] : []), ...(status === 'RESOLVED' ? [{ label: 'Resolved', at: createdAt.slice(0, 10) + 'T17:00', note: 'Issue fixed and verified.' }] : [])],
    messages: status === 'OPEN' ? [] : [{ author: 'Facilities Desk', role: 'STAFF', at: createdAt.slice(0, 10) + 'T10:15', body: 'We have assigned a technician. Inspection in progress.' }] };
};
export const tickets: TicketRecord[] = [
  tk(1042, 'stu-1001', 'cooling', 'AC not working', 'IN_PROGRESS', 'Room A • Seat A1', 'AC is not cooling properly during the morning shift.', '2026-10-06T08:15', 'High', 'staff-003'),
  tk(1045, 'stu-1001', 'power', 'Power socket loose', 'OPEN', 'Room A • Seat A2', 'The power socket near my desk is loose.', '2026-10-05T18:40'),
  tk(1038, 'stu-1001', 'wifi', 'Wi-Fi issue', 'RESOLVED', 'Room A', 'Wi-Fi drops every few minutes.', '2026-10-04T16:30', 'Normal', 'staff-003'),
  tk(1031, 'stu-1001', 'cleaning', 'Cleaning required', 'RESOLVED', 'Room B', 'Spillage near the water cooler.', '2026-09-28T11:20', 'Normal', 'staff-003'),
  tk(1046, 'stu-2001', 'furniture', 'Chair broken', 'OPEN', 'Hall K1 • Seat K1', 'Chair back support is broken.', '2026-10-05T09:00', 'Normal'),
  tk(1047, 'stu-2005', 'power', 'No charging point', 'IN_PROGRESS', 'Hall N1 • Seat N1', 'Charging point not working.', '2026-10-03T12:00', 'High', 'staff-005'),
];

const a = (id: number, kind: ActivityEntry['kind'], title: string, subtitle: string, at: string, branchId = MAIN, extra: Partial<ActivityEntry> = {}): ActivityEntry => ({ id: `act-${id}`, kind, title, subtitle, at, branchId, ...extra });
export const activities: ActivityEntry[] = [
  a(1, 'admission', 'Rohan Deshmukh', 'New Admission • Full Day Slot', `${APP_TODAY}T07:50`, MAIN, { badge: 'Desk B1', studentId: 'stu-1004' }),
  a(2, 'payment', 'Priya Kulkarni', 'Monthly Membership • Receipt #RCP-' + (400 + students.length * 2 - 1), `${APP_TODAY}T09:10`, MAIN, { amount: 1800, studentId: 'stu-1002' }),
  a(3, 'swap', 'Amit Shinde', 'Seat change request submitted', '2026-10-05T10:11', MAIN, { badge: 'A3 → C5', studentId: 'stu-1003' }),
  a(4, 'facility', 'Rahul Sharma', 'Facility issue reported • AC not working', '2026-10-06T08:15', MAIN, { studentId: 'stu-1001' }),
];
export const nextSeq = { student: 1012, otherStudent: 2009, due: 9, receipt: 400 + payN, payment: payN, activity: 5, ticket: 1048, request: 1104, checkIn: ciN, mhist: 1 };
