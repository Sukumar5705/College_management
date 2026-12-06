import type { BranchRecord, MembershipPlan, Period, StaffMember } from '../../data/contracts/admin';
import type { AttendanceReport, BranchSummary, CapacityReport, FacilityReport, FinanceReport, OwnerStudentDetail, OwnerStudentRow, RenewalsReport } from '../../data/contracts/owner';
import type { SeatMap } from '../../data/contracts/seating';
import type { BranchInput, PlanInput, StaffInput } from '../mock/adminDomain';

export interface OwnerSettings { orgName: string; supportEmail: string; dueReminderDays: number; sendReceipts: boolean; }
/** Owner / administration data. All figures are computed from the same shared records Staff and Students use. */
export interface AdminRepository {
  listBranches(): Promise<BranchSummary[]>;
  getBranch(id: string): Promise<BranchSummary>;
  createBranch(input: BranchInput): Promise<BranchRecord>;
  updateBranch(id: string, patch: Partial<Pick<BranchRecord, 'name' | 'address' | 'status'>>): Promise<BranchRecord>;
  listStudents(f: { branchId?: string; status?: string; q?: string }): Promise<OwnerStudentRow[]>;
  getStudent(id: string): Promise<OwnerStudentDetail>;
  listStaff(): Promise<(StaffMember & { branchName: string })[]>;
  createStaff(input: StaffInput): Promise<StaffMember>;
  updateStaff(id: string, patch: Partial<StaffMember>): Promise<StaffMember>;
  listPlans(): Promise<(MembershipPlan & { subscribers: number })[]>;
  savePlan(id: string | null, input: PlanInput & { active?: boolean }): Promise<MembershipPlan>;
  renewals(branchId?: string): Promise<RenewalsReport>;
  finance(f: { branchId?: string; period?: Period }): Promise<FinanceReport>;
  seatMap(branchId: string, room?: string): Promise<SeatMap>;
  capacity(branchId?: string): Promise<CapacityReport>;
  attendance(f: { branchId?: string; period?: Period }): Promise<AttendanceReport>;
  facility(branchId?: string): Promise<FacilityReport>;
  getSettings(): Promise<OwnerSettings>;
  saveSettings(patch: Partial<OwnerSettings>): Promise<OwnerSettings>;
  /** Demo only: restores the seeded mock data. */
  resetDemoData(): Promise<void>;
}
