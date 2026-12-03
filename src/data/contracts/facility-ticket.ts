import type { Id, ISODateTime } from './common';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type TicketCategory = 'cooling' | 'power' | 'wifi' | 'cleaning' | 'furniture' | 'other';
export interface TicketSummary { id: Id; number: number; title: string; category: TicketCategory; status: TicketStatus; location: string; reportedLabel: string; }
export interface TicketDetail extends TicketSummary {
  categoryLabel: string; submittedAt: ISODateTime; priority: 'High' | 'Normal'; description: string; attachmentLabel?: string;
  timeline: { label: string; time: string; note: string; chip?: string; state: 'done' | 'current' | 'pending' }[];
  messages: { author: string; role: string; time: string; body: string; footer?: string }[];
}
export interface FacilityOverview { zone: string; open: number; resolved: number; tickets: TicketSummary[]; }
export interface NewTicketInput { category: TicketCategory; location: string; description: string; priority: 'High' | 'Normal'; }
