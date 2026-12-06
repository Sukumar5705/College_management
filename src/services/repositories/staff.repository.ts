import type { StaffMember } from '../../data/contracts/admin';
import type { TicketRecord, ActivityEntry } from '../../data/contracts/admin';
import type { TicketStatus } from '../../data/contracts/facility-ticket';
import type { SeatMap } from '../../data/contracts/seating';
import type { AdmissionInput, AdmissionOptions, CheckInRecord, CheckInResult, CollectInput, DeskDue, DeskPayment, StaffRequest, StaffStudent, StudentProfile } from '../../data/contracts/staff';

export type StaffTicket = TicketRecord & { studentName: string; assigneeName?: string; branchName: string };
export interface StaffRepository {
  listStudents(): Promise<StaffStudent[]>;
  getStudentProfile(id: string): Promise<StudentProfile>;
  getAdmissionOptions(): Promise<AdmissionOptions & { availableSeats: string[] }>;
  admit(input: AdmissionInput): Promise<StaffStudent>;
  listDues(): Promise<DeskDue[]>;
  listPayments(): Promise<DeskPayment[]>;
  collectPayment(input: CollectInput): Promise<DeskPayment>;
  listCheckIns(): Promise<CheckInRecord[]>;
  checkIn(identifier: string): Promise<CheckInResult>;
  listRequests(): Promise<StaffRequest[]>;
  decideRequest(id: string, decision: 'APPROVED' | 'REJECTED', note: string): Promise<StaffRequest>;
  getSeatMap(): Promise<SeatMap>;
  listUnseatedStudents(): Promise<StaffStudent[]>;
  assignSeat(code: string, studentId: string): Promise<void>;
  releaseSeat(code: string): Promise<void>;
  setSeatMaintenance(code: string, on: boolean): Promise<void>;
  /** Facility queue */
  listTickets(): Promise<StaffTicket[]>;
  getTicket(id: string): Promise<StaffTicket>;
  assignTicket(id: string, staffId: string): Promise<StaffTicket>;
  setTicketStatus(id: string, status: TicketStatus, note?: string): Promise<StaffTicket>;
  addTicketComment(id: string, body: string): Promise<StaffTicket>;
  listBranchStaff(): Promise<StaffMember[]>;
  /** Profile & settings of the signed-in demo staff member */
  getProfile(): Promise<StaffMember & { branchName: string }>;
  updateProfile(patch: Partial<Pick<StaffMember, 'fullName' | 'phone' | 'email' | 'notifyRequests' | 'notifyDues'>>): Promise<StaffMember>;
  listActivity(): Promise<ActivityEntry[]>;
}
