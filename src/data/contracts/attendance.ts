import type { Id, ISODate, ISODateTime } from './common';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'upcoming';
export interface AttendanceDay { date: ISODate; status: AttendanceStatus; }
export interface AttendanceSession {
  id: Id; date: ISODate; shiftName: string; shiftWindow: string;
  checkIn?: ISODateTime; checkOut?: ISODateTime; status: Exclude<AttendanceStatus, 'upcoming'>; durationMinutes: number;
}
export interface AttendanceOverview {
  month: string; present: number; absent: number; late: number; ratePercent: number;
  days: AttendanceDay[]; sessions: AttendanceSession[];
}
