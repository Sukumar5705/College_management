import type { ISODate } from './common';
export type MembershipStatus = 'ACTIVE' | 'EXPIRING' | 'EXPIRED';
export interface Membership {
  id: string; planName: string; status: MembershipStatus; startDate: ISODate; endDate: ISODate; cycleDays: number;
  autoRenew: boolean; duration: string; seatType: string; seatLocation: string; shift: string; shiftWindow: string; zone: string; datesLabel: string;
}
export interface MembershipHistoryItem { id: string; planName: string; startDate: ISODate; endDate: ISODate; status: MembershipStatus; }
export interface MembershipDetails { current: Membership; history: MembershipHistoryItem[]; }
