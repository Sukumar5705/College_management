import type { Id, ISODateTime } from './common';
export type RequestType = 'SEAT_CHANGE' | 'PAUSE' | 'VACATE' | 'SHIFT_CHANGE';
export type RequestStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export interface RequestSummaryItem { id: Id; code: string; type: RequestType; title: string; subtitle: string; status: RequestStatus; from?: string; to?: string; tag?: string; submittedAt: ISODateTime; footer: string; }
export interface RequestDetail extends RequestSummaryItem {
  location: string; reason: string; currentSeat: string; requestedSeat: string; currentZone: string; targetZone: string; shiftAllocation: string; hallCategory: string;
  timeline: { label: string; at?: string; note?: string; state: 'done' | 'current' | 'pending' }[];
  audit: { title: string; time: string; by: string; body: string; active?: boolean }[];
}
export interface NewRequestInput { type: RequestType; desiredSeat: string; reason: string; attachmentName?: string; }
