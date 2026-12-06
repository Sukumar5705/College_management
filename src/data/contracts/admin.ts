import type { Id, ISODate, ISODateTime, Rupees } from './common';
import type { TicketCategory, TicketStatus } from './facility-ticket';

export interface BranchRecord { id: Id; name: string; code: string; address: string; status: 'ACTIVE' | 'INACTIVE'; openedOn: ISODate; }
export type StaffRole = 'DESK_OPERATOR' | 'MANAGER' | 'FACILITIES';
export interface StaffMember { id: Id; fullName: string; role: StaffRole; phone: string; email: string; branchId: Id; status: 'ACTIVE' | 'INACTIVE'; joinedOn: ISODate; notifyRequests: boolean; notifyDues: boolean; }
export interface MembershipPlan { id: Id; name: string; price: Rupees; durationDays: number; seatType: string; features: string[]; active: boolean; }
export interface MembershipHistoryRecord { id: Id; studentId: Id; planName: string; startDate: ISODate; endDate: ISODate; }

export interface TicketEvent { label: string; at: ISODateTime; note: string; chip?: string; }
export interface TicketMessage { author: string; role: 'STUDENT' | 'STAFF'; at: ISODateTime; body: string; }
export interface TicketRecord {
  id: Id; number: number; studentId: Id; branchId: Id; title: string; category: TicketCategory; status: TicketStatus; priority: 'High' | 'Normal';
  location: string; description: string; attachmentLabel?: string; assigneeId?: Id; createdAt: ISODateTime; resolvedAt?: ISODateTime; resolutionNote?: string;
  events: TicketEvent[]; messages: TicketMessage[];
}
export interface ActivityEntry { id: Id; kind: 'admission' | 'payment' | 'swap' | 'pause' | 'facility' | 'checkin'; title: string; subtitle: string; badge?: string; amount?: Rupees; at: ISODateTime; branchId: Id; studentId?: Id; }

export type Period = 'today' | '7d' | '30d';
export interface OwnerFilters { branchId?: Id | 'all'; period?: Period; }
