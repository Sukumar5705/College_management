import type { Id, ISODate, Rupees } from './common';
export type FeeStatus = 'PAID' | 'PENDING' | 'OVERDUE';
export interface FeeDue { id: Id; title: string; subtitle: string; amount: Rupees; dueDate: ISODate; status: FeeStatus; cycleStart: ISODate; cycleEnd: ISODate; note: string; }
export interface Payment { id: Id; title: string; amount: Rupees; paidOn: ISODate; method: string; receiptRef: string; kind: 'bank' | 'cash'; }
export interface FeeAccount {
  outstanding: Rupees; dueDate: ISODate; location: string; paidThisMonth: Rupees; paidOn: ISODate;
  pendingDues: Rupees; overdueCycles: number; upcoming: FeeDue[]; payments: Payment[]; lastPaymentRef: string;
}
