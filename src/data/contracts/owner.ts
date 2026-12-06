import type { BranchRecord, MembershipHistoryRecord, Period } from './admin';
import type { Id, Rupees } from './common';
import type { ActivityRecord } from './dashboard';
import type { DeskDue, DeskPayment, StaffStudent } from './staff';

export interface OwnerStudentRow extends StaffStudent { branchName: string; outstanding: Rupees; attendanceRate: number; }
export interface OwnerStudentDetail { student: OwnerStudentRow; dues: DeskDue[]; payments: DeskPayment[]; activity: ActivityRecord[]; attendanceDays: number; }
export interface RoomCapacity { branchId: Id; branchName: string; room: string; capacity: number; occupied: number; available: number; reserved: number; maintenance: number; }
export interface BranchSummary {
  branch: BranchRecord; capacity: number; occupied: number; available: number; reserved: number; maintenance: number; occupancyPct: number;
  students: number; activeStudents: number; staffCount: number; collected30d: Rupees; outstanding: Rupees; rooms: RoomCapacity[]; staff: { id: Id; fullName: string; role: string }[]; activity: ActivityRecord[];
}
export interface FinanceReport {
  period: Period; invoiced: Rupees; collected: Rupees; outstanding: Rupees; paymentCount: number;
  byBranch: { branchId: Id; name: string; collected: Rupees; outstanding: Rupees }[];
  payments: (DeskPayment & { branchName: string })[]; dues: (DeskDue & { branchName: string })[];
}
export interface CapacityReport { total: number; occupied: number; available: number; reserved: number; maintenance: number; utilisationPct: number; rooms: RoomCapacity[]; }
export interface AttendanceReport {
  period: Period; eligibleStudents: number; presentToday: number; ratePct: number;
  trend: { date: string; present: number }[]; byBranch: { branchId: Id; name: string; ratePct: number; present: number; eligible: number }[]; lowAttendance: { id: Id; name: string; branchName: string; ratePct: number }[];
}
export interface FacilityReport {
  total: number; open: number; inProgress: number; resolved: number; avgResolutionHours: number | null;
  byCategory: { category: string; count: number }[]; byPriority: { priority: string; count: number }[]; byBranch: { branchId: Id; name: string; open: number; resolved: number }[];
}
export interface RenewalsReport {
  active: OwnerStudentRow[]; expiring: OwnerStudentRow[]; expired: OwnerStudentRow[]; history: (MembershipHistoryRecord & { studentName: string; branchName: string })[];
}
