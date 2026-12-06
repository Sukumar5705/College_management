import type { Id, Rupees } from './common';
export type ActivityKind = 'admission' | 'payment' | 'swap' | 'pause' | 'facility' | 'checkin';
export interface ActivityRecord { id: Id; kind: ActivityKind; title: string; subtitle: string; timeLabel: string; badge?: string; amount?: Rupees; }
export interface StudentHomeData {
  studentFirstName: string; todayLabel: string; seat: { code: string; zone: string; floorDesk: string; shift: string; shiftWindow: string; room: string; roomName: string; branch: string };
  membership: { plan: string; validUntil: string; daysRemaining: number; percentRemaining: number };
  fees: { amount: number; dueLabel: string; status: 'PENDING' | 'PAID' }; attendance: { percent: number; present: number; absent: number; late: number };
  recentRequest?: { id: string; title: string; status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED'; route: string; submitted: string };
}
export interface OperationsDashboardData {
  staffFirstName: string; month: string; occupied: number; capacity: number; duesAmount: Rupees;
  stats: { active: number; present: number; pending: number }; shiftOccupancy: { occupied: number; total: number };
  pendingRequests: number; activity: ActivityRecord[]; pulse: string;
}
export interface OwnerDashboardData {
  ownerFirstName: string; scopeLabel: string; periodLabel: string; dateLabel: string;
  occupancy: { percent: number; occupied: number; capacity: number };
  enrolled: { count: number; newThisMonth: number }; kpis: { renewals: number; todayIn: number; presentPct: number; newAdmits: number };
  cluster: { occupied: number; available: number; repair: number; reserved: number; fillRate: number; seats: { code: string; status: string }[] };
  attendance: { checkedIn: number; inside: number; out: number; shifts: { name: string; pct: number }[] };
  collection: { total: Rupees; bars: { day: string; value: Rupees }[]; note: string };
  dues: { total: Rupees; students: number; items: { initials: string; name: string; seat: string; amount: Rupees; tag: string; tone: 'warning' | 'danger' }[] };
  renewals: { count: number; items: { name: string; seat: string; expires: string }[] };
  peakHours: { hour: string; pct: number }[]; activity: ActivityRecord[];
  branches: { id: string; name: string; occupancyPct: number; students: number; collected: Rupees; outstanding: Rupees }[];
}
