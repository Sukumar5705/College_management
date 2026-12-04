import type { Id, Rupees } from './common';
export type ActivityKind = 'admission' | 'payment' | 'swap' | 'pause' | 'facility' | 'checkin';
export interface ActivityRecord { id: Id; kind: ActivityKind; title: string; subtitle: string; timeLabel: string; badge?: string; amount?: Rupees; }
export interface StudentHomeData {
  studentFirstName: string; todayLabel: string; seat: { code: string; zone: string; floorDesk: string; shift: string; shiftWindow: string; room: string; roomName: string; branch: string };
  membership: { plan: string; validUntil: string; daysRemaining: number; percentRemaining: number };
  fees: { amount: number; dueLabel: string; status: 'PENDING' | 'PAID' }; attendance: { percent: number; present: number; absent: number; late: number };
  recentRequest: { id: string; title: string; status: 'PENDING_REVIEW'; route: string; submitted: string };
}
export interface OperationsDashboardData {
  staffFirstName: string; month: string; occupied: number; capacity: number; duesAmount: Rupees;
  stats: { active: number; present: number; pending: number }; shiftOccupancy: { occupied: number; total: number };
  pendingRequests: number; activity: ActivityRecord[]; pulse: string;
}
export interface OwnerDashboardData {
  ownerFirstName: string; dateLabel: string; branch: string; occupancy: { percent: number; occupied: number; capacity: number; delta: string };
  enrolled: { count: number; delta: string }; kpis: { renewals: number; todayIn: number; presentPct: number; newAdmits: number };
  cluster: { occupied: number; available: number; repair: number; fillRate: number };
  attendance: { checkedIn: number; inside: number; out: number; shifts: { name: string; pct: number }[] };
  collection: { total: Rupees; delta: string; bars: { day: string; value: number }[]; note: string };
  dues: { total: Rupees; students: number; items: { initials: string; name: string; seat: string; amount: Rupees; tag: string; tone: 'warning' | 'danger' }[] };
  renewals: { count: number; items: { name: string; seat: string; expires: string }[] };
  peakHours: { hour: string; pct: number }[]; activity: ActivityRecord[];
}
