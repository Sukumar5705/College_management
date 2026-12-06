import type { Id, ISODate, ISODateTime, Rupees } from './common';
import type { RequestStatus, RequestType } from './request';

export type StudentStatus = 'ACTIVE' | 'EXPIRING' | 'EXPIRED';
export type PaymentMethod = 'CASH' | 'UPI' | 'CARD';
export type DeskSeatStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';

export interface StaffStudent {
  id: Id; code: string; fullName: string; phone: string; email: string; seatCode?: string;
  plan: string; shift: string; status: StudentStatus; joinedOn: ISODate; validTill: ISODate;
  branchId: Id; cycleStart: ISODate; altPhone?: string; dob?: ISODate; gender?: 'Male' | 'Female' | 'Other'; address?: string; examFocus?: string;
}
export interface DeskDue { id: Id; kind: 'ADMISSION' | 'RENEWAL'; studentId: Id; studentName: string; seatCode?: string; title: string; amount: Rupees; paidAmount: Rupees; balance: Rupees; dueDate: ISODate; status: 'PENDING' | 'OVERDUE' | 'PAID'; }
export interface DeskPayment { id: Id; studentId: Id; studentName: string; dueId?: Id; simulated: true; status: 'CONFIRMED'; title: string; amount: Rupees; method: PaymentMethod; receiptNo: string; paidAt: ISODateTime; note?: string; }
export interface CheckInRecord { id: Id; studentId: Id; studentName: string; seatCode?: string; checkIn: ISODateTime; checkOut?: ISODateTime; }
export interface RequestEvent { label: string; at: ISODateTime; by: string; note?: string; }
export interface StaffRequest { id: Id; code: string; toValue?: string; events: RequestEvent[]; studentId: Id; studentName: string; seatCode?: string; type: RequestType; summary: string; reason: string; status: RequestStatus; submittedAt: ISODateTime; decisionNote?: string; }
export interface DeskSeat { code: string; status: DeskSeatStatus; studentId?: Id; branchId: Id; room: string; }

export interface AdmissionInput { fullName: string; phone: string; email: string; planId: string; shift: string; seatCode: string; branchId?: Id; }
export interface AdmissionOptions { plans: { id: string; label: string; price: Rupees }[]; shifts: string[]; }
export interface StudentProfile { student: StaffStudent; dues: DeskDue[]; payments: DeskPayment[]; checkIns: CheckInRecord[]; }
export interface CheckInResult { action: 'IN' | 'OUT'; record: CheckInRecord; }
export interface CollectInput { dueId: Id; method: PaymentMethod; note?: string; amount?: Rupees; }
