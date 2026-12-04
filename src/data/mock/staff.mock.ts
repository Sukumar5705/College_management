import type { AdmissionOptions, CheckInRecord, DeskDue, DeskPayment, DeskSeat, StaffRequest, StaffStudent } from '../contracts/staff';

export const admissionOptions: AdmissionOptions = {
  plans: [{ id: 'monthly', label: 'Monthly', price: 1800 }, { id: 'monthly-ac', label: 'Monthly AC', price: 2500 }, { id: 'full-day', label: 'Full Day', price: 3000 }],
  shifts: ['Morning', 'Afternoon', 'Evening', 'Full Day'],
};

const s = (n: number, fullName: string, seatCode: string | undefined, plan: string, shift: string, status: StaffStudent['status'], validTill: string): StaffStudent => ({
  id: `stu-${1000 + n}`, code: `STU-${1000 + n}`, fullName, phone: `98${String(76500000 + n * 1111).padStart(8, '0')}`, email: `${fullName.split(' ')[0].toLowerCase()}@example.com`,
  seatCode, plan, shift, status, joinedOn: '2026-08-01', validTill,
});

export const initialStudents: StaffStudent[] = [
  s(1, 'Rahul Sharma', 'A1', 'Monthly AC', 'Morning', 'ACTIVE', '2026-10-28'),
  s(2, 'Priya Kulkarni', 'A2', 'Monthly', 'Morning', 'ACTIVE', '2026-10-30'),
  s(3, 'Amit Shinde', 'A3', 'Full Day', 'Full Day', 'EXPIRING', '2026-10-10'),
  s(4, 'Rohan Deshmukh', 'B1', 'Full Day', 'Full Day', 'ACTIVE', '2026-11-05'),
  s(5, 'Sneha Joshi', 'B2', 'Monthly', 'Morning', 'EXPIRED', '2026-09-28'),
  s(6, 'Aman Joshi', 'C2', 'Monthly', 'Evening', 'ACTIVE', '2026-10-20'),
  s(7, 'Priya Shah', 'C3', 'Monthly AC', 'Afternoon', 'EXPIRING', '2026-10-11'),
  s(8, 'Vikram Rao', 'D1', 'Full Day', 'Full Day', 'ACTIVE', '2026-11-12'),
  s(9, 'Neha Patil', 'D2', 'Monthly', 'Morning', 'ACTIVE', '2026-10-25'),
  s(10, 'Karan Mehta', undefined, 'Monthly', 'Evening', 'ACTIVE', '2026-10-31'),
  s(11, 'Isha Kulkarni', undefined, 'Monthly AC', 'Morning', 'ACTIVE', '2026-11-02'),
];

const nm = (id: string) => initialStudents.find((x) => x.id === id)!;
const due = (n: number, sid: string, amount: number, dueDate: string, status: DeskDue['status'], title = 'Monthly Membership'): DeskDue =>
  ({ id: `due-${n}`, studentId: sid, studentName: nm(sid).fullName, seatCode: nm(sid).seatCode, title, amount, dueDate, status });
export const initialDues: DeskDue[] = [
  due(1, 'stu-1001', 2500, '2026-10-10', 'PENDING'), due(2, 'stu-1003', 1800, '2026-10-04', 'OVERDUE'), due(3, 'stu-1005', 1800, '2026-10-03', 'OVERDUE'),
  due(4, 'stu-1007', 2500, '2026-10-11', 'PENDING'), due(5, 'stu-1006', 1800, '2026-10-12', 'PENDING'),
];
export const initialPayments: DeskPayment[] = [
  { id: 'pay-1', studentId: 'stu-1002', studentName: 'Priya Kulkarni', title: 'Monthly Membership', amount: 1800, method: 'CASH', receiptNo: 'RCP-482', paidAt: '2026-10-06T09:10' },
  { id: 'pay-2', studentId: 'stu-1004', studentName: 'Rohan Deshmukh', title: 'Monthly Membership', amount: 3000, method: 'UPI', receiptNo: 'RCP-481', paidAt: '2026-10-06T08:40' },
];
export const initialCheckIns: CheckInRecord[] = [
  { id: 'ci-1', studentId: 'stu-1002', studentName: 'Priya Kulkarni', seatCode: 'A2', checkIn: '2026-10-06T08:02' },
  { id: 'ci-2', studentId: 'stu-1004', studentName: 'Rohan Deshmukh', seatCode: 'B1', checkIn: '2026-10-06T08:15', checkOut: '2026-10-06T11:40' },
];
const rq = (n: number, sid: string, type: StaffRequest['type'], summary: string, reason: string, status: StaffRequest['status'] = 'PENDING_REVIEW'): StaffRequest =>
  ({ id: `sreq-${n}`, code: `REQ-2026-${1100 + n}`, studentId: sid, studentName: nm(sid).fullName, seatCode: nm(sid).seatCode, type, summary, reason, status, submittedAt: `2026-10-0${6 - (n % 3)}T10:${10 + n}` });
export const initialRequests: StaffRequest[] = [
  rq(1, 'stu-1003', 'SEAT_CHANGE', 'A3 → C5', 'Prefer a quieter corner near the window.'),
  rq(2, 'stu-1007', 'PAUSE', '5 days (exam leave)', 'Appearing for state exam from 12 Oct.'),
  rq(3, 'stu-1008', 'SHIFT_CHANGE', 'Full Day → Evening', 'Started a part-time job.'),
  { ...rq(4, 'stu-1009', 'VACATE', 'Release desk D2', 'Relocating to another city.', 'APPROVED'), decisionNote: 'Clearance done.' },
];

/** Seat grid A–D × 1–10. Occupied seats are derived from the students above. */
export function buildInitialSeats(students: StaffStudent[]): DeskSeat[] {
  const reserved = new Set(['A4', 'C4', 'D9']), maint = new Set(['B5', 'C8']);
  return 'ABCD'.split('').flatMap((r) => Array.from({ length: 10 }, (_, i) => {
    const code = `${r}${i + 1}`, owner = students.find((st) => st.seatCode === code);
    return { code, status: owner ? 'occupied' : maint.has(code) ? 'maintenance' : reserved.has(code) ? 'reserved' : 'available', studentId: owner?.id } as DeskSeat;
  }));
}
