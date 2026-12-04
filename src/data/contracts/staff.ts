import type { Id, ISODate, ISODateTime, Rupees } from './common';
import type { RequestStatus, RequestType } from './request';

export type StudentStatus = 'ACTIVE' | 'EXPIRING' | 'EXPIRED';
export type PaymentMethod = 'CASH' | 'UPI' | 'CARD';
export type DeskSeatStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';

export interface StaffStudent {
  id: Id; code: string; fullName: string; phone: string; email: string; seatCode?: string;
  plan: string; shift: string; status: StudentStatus; joinedOn: ISODate; validTill: ISODate;
}
export interface DeskDue { id: Id; studentId: Id; studentName: string; seatCode?: string; title: string; amount: Rupees; dueDate: ISODate; status: 'PENDING' | 'OVERDUE' | 'PAID'; }
export interface DeskPayment { id: Id; studentId: Id; studentName: string; dueId?: Id; title: string; amount: Rupees; method: PaymentMethod; receiptNo: string; paidAt: ISODateTime; note?: string; }
export interface CheckInRecord { id: Id; studentId: Id; studentName: string; seatCode?: string; checkIn: ISODateTime; checkOut?: ISODateTime; }
export interface StaffRequest { id: Id; code: string; studentId: Id; studentName: string; seatCode?: string; type: RequestType; summary: string; reason: string; status: RequestStatus; submittedAt: ISODateTime; decisionNote?: string; }
export interface DeskSeat { code: string; status: DeskSeatStatus; studentId?: Id; }

export interface AdmissionInput { fullName: string; phone: string; email: string; planId: string; shift: string; seatCode: string; }
export interface AdmissionOptions { plans: { id: string; label: string; price: Rupees }[]; shifts: string[]; }
export interface StudentProfile { student: StaffStudent; dues: DeskDue[]; payments: DeskPayment[]; checkIns: CheckInRecord[]; }
export interface CheckInResult { action: 'IN' | 'OUT'; record: CheckInRecord; }
export interface CollectInput { dueId: Id; method: PaymentMethod; note?: string; }
