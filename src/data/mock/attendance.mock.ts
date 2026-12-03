import type { AttendanceOverview, AttendanceStatus } from '../contracts/attendance';
const known: Record<number, AttendanceStatus> = { 1: 'present', 2: 'present', 3: 'present', 4: 'absent', 5: 'present', 6: 'present' };
export const attendanceOverview: AttendanceOverview = {
  month: '2026-10', present: 18, absent: 3, late: 1, ratePercent: 86,
  days: Array.from({ length: 31 }, (_, i) => ({ date: `2026-10-${String(i + 1).padStart(2, '0')}`, status: known[i + 1] ?? 'upcoming' })),
  sessions: [
    { id: 's3', date: '2026-10-06', shiftName: 'Morning Shift', shiftWindow: '08:02 AM – 11:58 AM', status: 'present', durationMinutes: 236, checkIn: '2026-10-06T08:02', checkOut: '2026-10-06T11:58' },
    { id: 's2', date: '2026-10-05', shiftName: 'Morning Shift', shiftWindow: '08:05 AM – 12:01 PM', status: 'present', durationMinutes: 236 },
    { id: 's1', date: '2026-10-04', shiftName: 'Morning Shift', shiftWindow: 'No entry recorded', status: 'absent', durationMinutes: 0 },
  ],
};
