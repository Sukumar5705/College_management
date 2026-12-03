import type { ActivityRecord, OperationsDashboardData, OwnerDashboardData, StudentHomeData } from '../contracts/dashboard';
import { APP_TODAY_LABEL } from './clock';
export const studentHome: StudentHomeData = {
  studentFirstName: 'Rahul', todayLabel: APP_TODAY_LABEL,
  seat: { code: 'A-24', zone: 'Quiet Pod', floorDesk: 'Floor 1 • Desk A-24', shift: 'Morning Shift', shiftWindow: '6:00 AM – 12:00 PM', room: 'Room A', roomName: 'Quiet Study Hall', branch: 'Main Branch (FC Road, Pune)' },
  membership: { plan: 'Monthly AC Plan', validUntil: '28 Oct 2026', daysRemaining: 22, percentRemaining: 79 },
  fees: { amount: 2500, dueLabel: 'Due on 10 Oct', status: 'PENDING' }, attendance: { percent: 86, present: 18, absent: 3, late: 1 },
  recentRequest: { id: 'req-1042', title: 'Seat Swap Request', status: 'PENDING_REVIEW', route: 'A-24 → B-12 (Corner Window)', submitted: 'Submitted Today, 9:15 AM' },
};
const act = (a: ActivityRecord) => a;
const staffActivity: ActivityRecord[] = [
  act({ id: 'a1', kind: 'admission', title: 'Rohan Deshmukh', subtitle: 'New Admission • Full Day Slot', timeLabel: '12m ago', badge: 'Desk B-14' }),
  act({ id: 'a2', kind: 'payment', title: 'Priya Kulkarni', subtitle: 'Monthly Fee • Receipt #482', timeLabel: '', amount: 1800 }),
  act({ id: 'a3', kind: 'swap', title: 'Amit Shinde', subtitle: 'Seat Swap Request • Morning', timeLabel: '1h ago', badge: 'A-04 ⇄ C-12' }),
];
export const operationsDashboard: OperationsDashboardData = {
  staffFirstName: 'Tejas', month: 'December', occupied: 198, capacity: 240, duesAmount: 124500, stats: { active: 248, present: 186, pending: 18 },
  shiftOccupancy: { occupied: 198, total: 240 }, pendingRequests: 3, activity: staffActivity, pulse: 'Facility is running at 94% on-time…',
};
export const ownerDashboard: OwnerDashboardData = {
  ownerFirstName: 'Tejas', dateLabel: 'Today • 8 Oct 2026', branch: 'Main Branch',
  occupancy: { percent: 84, occupied: 198, capacity: 240, delta: '+4.2% vs prev' }, enrolled: { count: 218, delta: '+12 this month' },
  kpis: { renewals: 12, todayIn: 186, presentPct: 78, newAdmits: 8 },
  cluster: { occupied: 198, available: 35, repair: 7, fillRate: 84 },
  attendance: { checkedIn: 186, inside: 64, out: 122, shifts: [{ name: 'Morning Shift (06:00 - 14:00)', pct: 82 }, { name: 'Evening Shift (14:00 - 22:00)', pct: 76 }, { name: 'Night Shift (22:00 - 06:00)', pct: 74 }] },
  collection: { total: 128450, delta: '↑ 12.5% vs previous month', note: 'Highest collection on Friday', bars: [{ day: 'Mon', value: 14 }, { day: 'Tue', value: 12 }, { day: 'Wed', value: 21 }, { day: 'Thu', value: 25 }, { day: 'Fri', value: 31 }, { day: 'Sat', value: 12 }, { day: 'Sun', value: 15 }] },
  dues: { total: 28400, students: 18, items: [
    { initials: 'RS', name: 'Rahul Sharma', seat: 'Seat A-24 • Full Day', amount: 2500, tag: 'Due today', tone: 'warning' },
    { initials: 'AP', name: 'Amit Patil', seat: 'Seat B-12 • Evening', amount: 1800, tag: '2 days overdue', tone: 'danger' },
    { initials: 'SJ', name: 'Sneha Joshi', seat: 'Seat C-08 • Morning', amount: 2500, tag: '3 days overdue', tone: 'danger' } ] },
  renewals: { count: 12, items: [{ name: 'Rahul Sharma', seat: 'Seat A-24', expires: 'Expires 10 Oct' }, { name: 'Priya Shah', seat: 'Seat B-18', expires: 'Expires 11 Oct' }, { name: 'Aman Joshi', seat: 'Seat C-03', expires: 'Expires 13 Oct' }] },
  peakHours: [{ hour: '06 AM', pct: 45 }, { hour: '08 AM', pct: 96 }, { hour: '10 AM', pct: 80 }, { hour: '12 PM', pct: 62 }, { hour: '04 PM', pct: 70 }, { hour: '06 PM', pct: 85 }, { hour: '08 PM', pct: 58 }],
  activity: [
    act({ id: 'o1', kind: 'admission', title: 'New student admitted', subtitle: 'Rahul Sharma • Allocated Seat A-24', timeLabel: '10m ago' }),
    act({ id: 'o2', kind: 'payment', title: 'Payment received', subtitle: '₹2,500 via UPI (Sneha Patil)', timeLabel: '25m ago' }),
    act({ id: 'o3', kind: 'swap', title: 'Seat transferred', subtitle: 'A-24 → A-31 by Admin Desk', timeLabel: '1h ago' }),
    act({ id: 'o4', kind: 'pause', title: 'Pause request submitted', subtitle: 'Priya Shah • 5 days exam leave', timeLabel: '2h ago' }),
    act({ id: 'o5', kind: 'facility', title: 'Facility issue reported', subtitle: 'AC cooling lower • Room A Unit 2', timeLabel: '3h ago' }) ],
};
export const staffHistory: ActivityRecord[] = [...staffActivity, ...ownerDashboard.activity];
export const studentDirectory = [
  { id: 'stu-001', name: 'Rahul Sharma', seat: 'A-24', plan: 'Monthly AC', status: 'ACTIVE' }, { id: 'stu-002', name: 'Priya Kulkarni', seat: 'B-07', plan: 'Monthly', status: 'ACTIVE' },
  { id: 'stu-003', name: 'Amit Shinde', seat: 'A-04', plan: 'Full Day', status: 'EXPIRING' }, { id: 'stu-004', name: 'Rohan Deshmukh', seat: 'B-14', plan: 'Full Day', status: 'ACTIVE' },
  { id: 'stu-005', name: 'Sneha Joshi', seat: 'C-08', plan: 'Morning', status: 'EXPIRED' },
];
