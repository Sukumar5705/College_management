import type { ActivityRecord } from '../../data/contracts/dashboard';
import { APP_TODAY } from '../../data/mock/clock';
import { buildInitialSeats, initialCheckIns, initialDues, initialPayments, initialRequests, initialStudents } from '../../data/mock/staff.mock';

/** In-memory "database" for desk operations. Only the mock repositories touch it. */
export const store = {
  students: structuredClone(initialStudents),
  dues: structuredClone(initialDues),
  payments: structuredClone(initialPayments),
  checkIns: structuredClone(initialCheckIns),
  requests: structuredClone(initialRequests),
  seats: buildInitialSeats(initialStudents),
  activity: [] as ActivityRecord[],
  admissions: 0, checkInsMade: 0, duesPaid: 0,
};
export const seq = { student: 12, due: 6, receipt: 483, activity: 1, checkIn: 3, payment: 3 };

export const nowIso = () => { const d = new Date(); return `${APP_TODAY}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export const pushActivity = (a: Omit<ActivityRecord, 'id' | 'timeLabel'>) => { store.activity.unshift({ ...a, id: `sa-${seq.activity++}`, timeLabel: 'Just now' }); };
