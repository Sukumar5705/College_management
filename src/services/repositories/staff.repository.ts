import type { SeatMap } from '../../data/contracts/seating';
import type { AdmissionInput, AdmissionOptions, CheckInRecord, CheckInResult, CollectInput, DeskDue, DeskPayment, StaffRequest, StaffStudent, StudentProfile } from '../../data/contracts/staff';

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
}
