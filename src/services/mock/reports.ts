import type { Period } from '../../data/contracts/admin';
import type { AttendanceDay, AttendanceOverview, AttendanceSession } from '../../data/contracts/attendance';
import type { ActivityRecord, OperationsDashboardData, OwnerDashboardData, StudentHomeData } from '../../data/contracts/dashboard';
import type { FeeAccount } from '../../data/contracts/fee';
import type { MembershipDetails } from '../../data/contracts/membership';
import type { AttendanceReport, BranchSummary, CapacityReport, FacilityReport, FinanceReport, OwnerStudentDetail, OwnerStudentRow, RenewalsReport, RoomCapacity } from '../../data/contracts/owner';
import type { SeatCell, SeatMap, SeatingOverview } from '../../data/contracts/seating';
import type { TicketDetail } from '../../data/contracts/facility-ticket';
import type { RequestDetail, RequestSummaryItem } from '../../data/contracts/request';
import type { ActivityEntry, TicketRecord } from '../../data/contracts/admin';
import type { StaffRequest } from '../../data/contracts/staff';
import { APP_TODAY_LABEL } from '../../data/mock/clock';
import { addDays, daysBetween, formatDate, formatTime } from '../../utils/date';
import { db, TODAY } from './db';
import { branchOf, getBranch, getRequest, getStudent, getTicket, requestTypeLabel } from './domain';

const WINDOW: Record<string, [string, string]> = { Morning: ['6:00 AM', '12:00 PM'], Afternoon: ['12:00 PM', '6:00 PM'], Evening: ['6:00 PM', '11:00 PM'], 'Full Day': ['24 Hours', '(Flexible)'] };
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const branchName = (id: string) => getBranch(id).name;
export const inPeriod = (date: string, period: Period) => { const d = date.slice(0, 10); return period === 'today' ? d === TODAY : d >= addDays(TODAY, period === '7d' ? -6 : -29) && d <= TODAY; };
const inScope = (branchId: string | undefined, id: string) => !branchId || branchId === 'all' || branchId === id;
const periodLabel = (p: Period) => (p === 'today' ? 'Today' : p === '7d' ? 'Last 7 days' : 'Last 30 days');
const label = (at: string) => (at.slice(0, 10) === TODAY ? `Today, ${formatTime(at)}` : formatDate(at, false));
const toRecord = (a: ActivityEntry): ActivityRecord => ({ id: a.id, kind: a.kind, title: a.title, subtitle: a.subtitle, timeLabel: label(a.at), badge: a.badge, amount: a.amount });
export const activityFor = (branchId?: string, limit = 50, studentId?: string) => db.activities.filter((a) => inScope(branchId, a.branchId) && (!studentId || a.studentId === studentId)).slice(0, limit).map(toRecord);

/* ---------- shared calculations (one implementation each) ---------- */
export function seatCounts(branchId?: string, room?: string) {
  const seats = db.seats.filter((s) => inScope(branchId, s.branchId) && (!room || s.room === room));
  const c = (k: string) => seats.filter((s) => s.status === k).length;
  return { capacity: seats.length, occupied: c('occupied'), available: c('available'), reserved: c('reserved'), maintenance: c('maintenance') };
}
export const outstandingOf = (studentId?: string, branchId?: string) => sum(db.dues.filter((d) => d.status !== 'PAID' && (!studentId || d.studentId === studentId) && inScope(branchId, branchOf(d.studentId))).map((d) => d.balance));
export const collectedIn = (period: Period, branchId?: string) => sum(db.payments.filter((p) => inPeriod(p.paidAt, period) && inScope(branchId, branchOf(p.studentId))).map((p) => p.amount));
const isLate = (inTime: string) => inTime.slice(11, 16) > '09:00';
/** Attendance rate = (present + late days) / eligible days. Eligible = days of the month before today, plus today if the student checked in. Expired students without records are excluded by the caller. */
export function attendanceStats(studentId: string, month = TODAY.slice(0, 7)) {
  const recs = db.checkIns.filter((c) => c.studentId === studentId && c.checkIn.startsWith(month));
  const days = new Set(recs.map((r) => r.checkIn.slice(0, 10)));
  const lastDay = Number(TODAY.slice(8)), todayHas = days.has(TODAY);
  const eligible = lastDay - 1 + (todayHas ? 1 : 0);
  const late = new Set(recs.filter((r) => isLate(r.checkIn)).map((r) => r.checkIn.slice(0, 10))).size;
  const presentDays = days.size;
  return { recs, days, eligible, present: presentDays - late, late, absent: Math.max(0, eligible - presentDays), rate: pct(presentDays, eligible) };
}
const rowOf = (s: ReturnType<typeof getStudent>): OwnerStudentRow => ({ ...s, branchName: branchName(s.branchId), outstanding: outstandingOf(s.id), attendanceRate: attendanceStats(s.id).rate });

/* ---------- student views ---------- */
export function studentAttendance(studentId: string): AttendanceOverview {
  const st = getStudent(studentId), a = attendanceStats(studentId), month = TODAY.slice(0, 7), last = Number(TODAY.slice(8));
  const days: AttendanceDay[] = Array.from({ length: 31 }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
    const rec = a.recs.find((r) => r.checkIn.startsWith(date));
    return { date, status: rec ? (isLate(rec.checkIn) ? 'late' : 'present') : i + 1 < last ? 'absent' : 'upcoming' };
  });
  const sessions: AttendanceSession[] = [...days].reverse().filter((d) => d.status !== 'upcoming').map((d) => {
    const rec = a.recs.find((r) => r.checkIn.startsWith(d.date));
    const mins = rec?.checkOut ? daysBetween(d.date, d.date) + (Number(rec.checkOut.slice(11, 13)) * 60 + Number(rec.checkOut.slice(14, 16))) - (Number(rec.checkIn.slice(11, 13)) * 60 + Number(rec.checkIn.slice(14, 16))) : 0;
    return { id: `s-${d.date}`, date: d.date, shiftName: `${st.shift} Shift`, status: d.status as 'present' | 'late' | 'absent', durationMinutes: mins, checkIn: rec?.checkIn, checkOut: rec?.checkOut,
      shiftWindow: rec ? `${formatTime(rec.checkIn)} – ${rec.checkOut ? formatTime(rec.checkOut) : 'In progress'}` : 'No entry recorded' };
  });
  return { month, present: a.present, absent: a.absent, late: a.late, ratePercent: a.rate, days, sessions };
}
export function studentFees(studentId: string): FeeAccount {
  const open = db.dues.filter((d) => d.studentId === studentId && d.status !== 'PAID').sort((x, y) => x.dueDate.localeCompare(y.dueDate));
  const paid = db.payments.filter((p) => p.studentId === studentId).sort((x, y) => y.paidAt.localeCompare(x.paidAt));
  const st = getStudent(studentId), last = paid[0];
  return {
    outstanding: sum(open.map((d) => d.balance)), dueDate: open[0]?.dueDate ?? TODAY, location: `${db.seats.find((s) => s.code === st.seatCode && s.branchId === st.branchId)?.room ?? 'No seat'} • ${st.plan}`,
    paidThisMonth: sum(paid.filter((p) => p.paidAt.startsWith(TODAY.slice(0, 7))).map((p) => p.amount)), paidOn: last?.paidAt.slice(0, 10) ?? TODAY, pendingDues: sum(open.map((d) => d.balance)), overdueCycles: open.filter((d) => d.status === 'OVERDUE').length,
    lastPaymentRef: last?.receiptNo ?? '—',
    upcoming: open.map((d) => ({ id: d.id, title: d.title, subtitle: `${st.plan} Plan • ${d.kind === 'ADMISSION' ? 'Admission' : 'Renewal'}`, amount: d.balance, dueDate: d.dueDate, status: d.status === 'OVERDUE' ? 'OVERDUE' : 'PENDING', cycleStart: d.dueDate, cycleEnd: addDays(d.dueDate, 29), note: d.paidAmount ? `₹${d.paidAmount} already paid of ₹${d.amount}.` : 'Pay at the desk, or use the demo payment below (simulated).' })),
    payments: paid.map((p) => ({ id: p.id, title: p.title, amount: p.amount, paidOn: p.paidAt.slice(0, 10), method: p.method === 'CASH' ? 'Desk Cash' : p.method === 'UPI' ? 'UPI (demo)' : 'Card (demo)', receiptRef: p.receiptNo, kind: p.method === 'CASH' ? 'cash' : 'bank' })),
  };
}
export function studentMembership(studentId: string): MembershipDetails {
  const st = getStudent(studentId), plan = db.plans.find((p) => p.name === st.plan);
  const seat = db.seats.find((s) => s.code === st.seatCode && s.branchId === st.branchId), w = WINDOW[st.shift] ?? WINDOW.Morning;
  return {
    current: { id: `mem-${st.id}`, planName: st.plan, status: st.status, startDate: st.cycleStart, endDate: st.validTill, cycleDays: daysBetween(st.cycleStart, st.validTill) + 1, autoRenew: false,
      duration: (plan?.durationDays ?? 30) >= 90 ? 'Quarterly' : 'Monthly', seatType: plan?.seatType ?? 'Standard', seatLocation: seat ? `${seat.room} • Desk ${seat.code}` : 'No seat assigned', shift: st.shift, shiftWindow: `${w[0]} – ${w[1]}`, zone: `Row ${st.seatCode?.[0] ?? '—'}`, datesLabel: `${formatDate(st.cycleStart, false)} – ${formatDate(st.validTill, false)}` },
    history: db.membershipHistory.filter((h) => h.studentId === studentId).map((h) => ({ id: h.id, planName: h.planName, startDate: h.startDate, endDate: h.endDate, status: 'EXPIRED' as const })),
  };
}
export function seatingOverview(studentId: string): SeatingOverview {
  const st = getStudent(studentId), seat = db.seats.find((s) => s.code === st.seatCode && s.branchId === st.branchId), br = getBranch(st.branchId), w = WINDOW[st.shift] ?? WINDOW.Morning;
  const rooms = [...new Set(db.seats.filter((s) => s.branchId === st.branchId).map((s) => s.room))];
  const slot = (id: string, name: string, start: string, end: string) => ({ id, name, start, end });
  return {
    allocation: { seatCode: st.seatCode ?? '—', deskName: seat ? `Desk ${seat.code}` : 'Unassigned', floor: 'Ground Floor', hall: seat?.room ?? '—', room: seat?.room ?? '—', roomHall: seat?.room ?? '—', shift: slot(st.shift.toLowerCase(), `${st.shift} Shift`, w[0], w[1]), branch: `${br.name} (${br.address})` },
    shifts: [slot('morning', 'Morning', '06:00 AM', '12:00 PM'), slot('afternoon', 'Afternoon', '12:00 PM', '06:00 PM'), slot('evening', 'Evening', '06:00 PM', '11:00 PM'), slot('full', 'Full Day', '24 Hours', '(Flexible)')],
    halls: [{ id: 'all', name: 'All Halls' }, ...rooms.map((r) => ({ id: r, name: r }))],
  };
}
export function seatMap(branchId: string, room?: string): SeatMap {
  const seats = db.seats.filter((s) => s.branchId === branchId && (!room || s.room === room));
  const rooms = [...new Set(seats.map((s) => s.room))], cols = Math.max(...seats.map((s) => 1 * Number(s.code.replace(/\D/g, ''))), 1);
  const letters = [...new Set(seats.map((s) => s.code.replace(/\d/g, '')))];
  const grouped = letters.length > 1 ? letters : [...new Set(seats.map((s) => s.code.replace(/\d/g, '')))];
  const rows = grouped.map((id) => ({ id, cells: seats.filter((s) => s.code.replace(/\d/g, '') === id).map((s): SeatCell => ({ kind: 'seat', code: s.code, status: s.status })) }));
  const flat = letters.length === 1;
  const perRow = flat ? 10 : cols;
  const outRows = flat ? Array.from({ length: Math.ceil(seats.length / perRow) }, (_, i) => ({ id: `R${i + 1}`, cells: rows[0].cells.slice(i * perRow, (i + 1) * perRow) })) : rows;
  return { hallId: rooms[0] ?? '', hallName: rooms.join(' + '), floor: 'Ground Floor', columns: Array.from({ length: perRow }, (_, i) => String(i + 1).padStart(2, '0')), rows: outRows, totals: seatCounts(branchId, room) };
}

/* requests (student view) */
const requestSummary = (r: StaffRequest): RequestSummaryItem => {
  const last = r.events[r.events.length - 1];
  return { id: r.id, code: r.code, type: r.type, title: requestTypeLabel(r.type), subtitle: r.reason.slice(0, 40), status: r.status, from: r.summary.includes('→') ? `Seat ${r.summary.split(' → ')[0]}` : r.summary, to: r.summary.includes('→') ? `Seat ${r.summary.split(' → ')[1]}` : undefined,
    tag: r.status === 'PENDING_REVIEW' ? undefined : r.decisionNote, submittedAt: r.submittedAt,
    footer: r.status === 'PENDING_REVIEW' ? `Submitted ${formatDate(r.submittedAt, false)} • Awaiting desk review` : `${last.label} ${formatDate(last.at, false)}${last.note ? ` • ${last.note}` : ''}` };
};
export const studentRequests = (studentId: string) => db.requests.filter((r) => r.studentId === studentId).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).map(requestSummary);
export function requestDetailFor(id: string): RequestDetail {
  const r = getRequest(id), st = getStudent(r.studentId), seat = db.seats.find((s) => s.code === st.seatCode && s.branchId === st.branchId);
  const decided = r.status !== 'PENDING_REVIEW', w = WINDOW[st.shift] ?? WINDOW.Morning;
  return { ...requestSummary(r), location: `${seat?.room ?? '—'} • Ground Fl`, reason: r.reason, currentSeat: r.summary.split(' → ')[0], requestedSeat: r.toValue ?? '—', currentZone: `Row ${st.seatCode?.[0] ?? '—'} • ${st.plan}`, targetZone: r.toValue ? `Row ${r.toValue[0]}` : '—', shiftAllocation: `${st.shift} (${w[0]} – ${w[1]})`, hallCategory: db.plans.find((p) => p.name === st.plan)?.seatType ?? 'Standard',
    timeline: [{ label: 'Submitted', at: `${formatDate(r.submittedAt)} • ${formatTime(r.submittedAt)}`, state: 'done' }, { label: 'Under Review', at: decided ? 'Reviewed by desk' : 'Pending Desk Coordinator Review', state: decided ? 'done' : 'current' },
      { label: r.status === 'CANCELLED' ? 'Cancelled' : 'Decision', at: decided ? `${r.status === 'APPROVED' ? 'Approved' : r.status === 'REJECTED' ? 'Rejected' : 'Cancelled'}${r.decisionNote ? ` — ${r.decisionNote}` : ''}` : 'Not yet available', state: decided ? 'done' : 'pending' }],
    audit: r.events.map((e, i) => ({ title: e.label, time: formatTime(e.at), by: `By ${e.by}`, body: e.note ?? (e.label === 'Submitted' ? `Request ${r.code} submitted: ${r.summary}.` : 'Status updated.'), active: i === r.events.length - 1 && !decided })) };
}

/* tickets (student view) */
const reported = (at: string) => (at.slice(0, 10) === TODAY ? `Reported today, ${formatTime(at)}` : `${formatDate(at, false)}, ${formatTime(at)}`);
export const ticketSummary = (t: TicketRecord) => ({ id: t.id, number: t.number, title: t.title, category: t.category, status: t.status, location: t.location, reportedLabel: reported(t.createdAt) });
const CAT: Record<string, string> = { cooling: 'Facilities & Environment', power: 'Electrical', wifi: 'Network', cleaning: 'Housekeeping', furniture: 'Furniture', other: 'General' };
export function ticketDetailFor(id: string): TicketDetail {
  const t = getTicket(id), done = t.status === 'RESOLVED';
  const timeline: TicketDetail['timeline'] = t.events.map((e, i) => ({ label: e.label, time: formatTime(e.at), note: e.note, chip: e.chip, state: i === t.events.length - 1 && !done ? 'current' : 'done' }));
  if (!done) timeline.push({ label: 'Resolved', time: 'Pending', note: 'Requires resolution note from facilities', state: 'pending' });
  const asg = t.assigneeId ? db.staff.find((s) => s.id === t.assigneeId) : undefined;
  return { ...ticketSummary(t), categoryLabel: CAT[t.category], submittedAt: t.createdAt, priority: t.priority, description: t.description, attachmentLabel: t.attachmentLabel, timeline,
    messages: t.messages.map((m, i) => ({ author: m.author, role: m.role === 'STAFF' ? 'ADMIN' : 'STUDENT', time: `${formatTime(m.at)} • ${label(m.at).startsWith('Today') ? 'Today' : formatDate(m.at, false)}`, body: m.body, footer: i === 0 && asg ? `Assigned: ${asg.fullName}` : undefined })) };
}

/* ---------- dashboards ---------- */
export function studentHome(studentId: string): StudentHomeData {
  const st = getStudent(studentId), mem = studentMembership(studentId).current, o = seatingOverview(studentId).allocation, att = attendanceStats(studentId), fees = studentFees(studentId);
  const left = Math.max(0, daysBetween(TODAY, st.validTill)), total = Math.max(1, mem.cycleDays);
  const reqs = db.requests.filter((r) => r.studentId === studentId).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const rq = reqs.find((r) => r.status === 'PENDING_REVIEW') ?? reqs[0];
  return { studentFirstName: st.fullName.split(' ')[0], todayLabel: APP_TODAY_LABEL,
    seat: { code: o.seatCode, zone: o.deskName, floorDesk: `${o.floor} • Desk ${o.seatCode}`, shift: o.shift.name, shiftWindow: `${o.shift.start} – ${o.shift.end}`, room: o.room, roomName: o.roomHall, branch: o.branch },
    membership: { plan: `${st.plan} Plan`, validUntil: formatDate(st.validTill), daysRemaining: left, percentRemaining: Math.min(100, pct(left, total)) },
    fees: { amount: fees.outstanding, dueLabel: fees.outstanding ? `Due on ${formatDate(fees.dueDate, false)}` : 'All paid', status: fees.outstanding ? 'PENDING' : 'PAID' },
    attendance: { percent: att.rate, present: att.present, absent: att.absent, late: att.late },
    recentRequest: rq && { id: rq.id, title: requestTypeLabel(rq.type), status: rq.status, route: rq.summary, submitted: `Submitted ${formatDate(rq.submittedAt, false)}, ${formatTime(rq.submittedAt)}` } };
}
export function opsDashboard(branchId: string, staffName: string): OperationsDashboardData {
  const c = seatCounts(branchId), studs = db.students.filter((s) => s.branchId === branchId);
  const present = new Set(db.checkIns.filter((x) => x.checkIn.startsWith(TODAY) && branchOf(x.studentId) === branchId).map((x) => x.studentId)).size;
  const dueStudents = new Set(db.dues.filter((d) => d.status !== 'PAID' && branchOf(d.studentId) === branchId).map((d) => d.studentId)).size;
  const pending = db.requests.filter((r) => r.status === 'PENDING_REVIEW' && branchOf(r.studentId) === branchId).length;
  const open = db.tickets.filter((t) => t.status !== 'RESOLVED' && t.branchId === branchId).length;
  return { staffFirstName: staffName.split(' ')[0], month: 'October', occupied: c.occupied, capacity: c.capacity, duesAmount: outstandingOf(undefined, branchId),
    stats: { active: studs.filter((s) => s.status !== 'EXPIRED').length, present, pending: dueStudents }, shiftOccupancy: { occupied: c.occupied, total: c.capacity }, pendingRequests: pending,
    activity: activityFor(branchId, 3), pulse: `${open} open facility ticket${open === 1 ? '' : 's'} • ${pending} request${pending === 1 ? '' : 's'} awaiting review` };
}

/* ---------- owner ---------- */
export function branchSummary(id: string): BranchSummary {
  const b = getBranch(id), c = seatCounts(id), studs = db.students.filter((s) => s.branchId === id), rooms = roomCapacities(id);
  return { branch: b, ...c, occupancyPct: pct(c.occupied, c.capacity), students: studs.length, activeStudents: studs.filter((s) => s.status !== 'EXPIRED').length, staffCount: db.staff.filter((s) => s.branchId === id && s.status === 'ACTIVE').length,
    collected30d: collectedIn('30d', id), outstanding: outstandingOf(undefined, id), rooms, staff: db.staff.filter((s) => s.branchId === id).map((s) => ({ id: s.id, fullName: s.fullName, role: s.role })), activity: activityFor(id, 8) };
}
export function roomCapacities(branchId?: string): RoomCapacity[] {
  return db.branches.filter((b) => inScope(branchId, b.id)).flatMap((b) => [...new Set(db.seats.filter((s) => s.branchId === b.id).map((s) => s.room))].map((room) => ({ branchId: b.id, branchName: b.name, room, ...seatCounts(b.id, room) })));
}
export function ownerDashboard(f: { branchId?: string; period?: Period }, ownerName: string): OwnerDashboardData {
  const period = f.period ?? '30d', bid = f.branchId ?? 'all', studs = db.students.filter((s) => inScope(bid, s.branchId)), c = seatCounts(bid);
  const todayIn = db.checkIns.filter((x) => x.checkIn.startsWith(TODAY) && inScope(bid, branchOf(x.studentId)));
  const bars = Array.from({ length: 7 }, (_, i) => { const d = addDays(TODAY, i - 6); return { day: formatDate(d, false).slice(0, 6), value: sum(db.payments.filter((p) => p.paidAt.startsWith(d) && inScope(bid, branchOf(p.studentId))).map((p) => p.amount)) }; });
  const best = bars.reduce((a, b) => (b.value > a.value ? b : a), bars[0]);
  const dues = db.dues.filter((d) => d.status !== 'PAID' && inScope(bid, branchOf(d.studentId))).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const expiring = studs.filter((s) => s.status === 'EXPIRING');
  const active = studs.filter((s) => s.status !== 'EXPIRED');
  const hours = [6, 8, 10, 12, 16, 18, 20].map((h) => ({ h, n: db.checkIns.filter((x) => inScope(bid, branchOf(x.studentId)) && Number(x.checkIn.slice(11, 13)) >= h && Number(x.checkIn.slice(11, 13)) < h + 2).length }));
  const maxH = Math.max(1, ...hours.map((x) => x.n));
  const shiftPct = (shift: string) => { const pool = active.filter((s) => s.shift === shift); return pct(new Set(todayIn.filter((x) => pool.some((s) => s.id === x.studentId)).map((x) => x.studentId)).size, pool.length); };
  const monthStart = TODAY.slice(0, 7);
  return {
    ownerFirstName: ownerName.split(' ')[0], scopeLabel: bid === 'all' ? 'All branches' : branchName(bid), periodLabel: periodLabel(period), dateLabel: APP_TODAY_LABEL,
    occupancy: { percent: pct(c.occupied, c.capacity), occupied: c.occupied, capacity: c.capacity }, enrolled: { count: active.length, newThisMonth: studs.filter((s) => s.joinedOn.startsWith(monthStart)).length },
    kpis: { renewals: expiring.length, todayIn: new Set(todayIn.map((x) => x.studentId)).size, presentPct: pct(new Set(todayIn.map((x) => x.studentId)).size, active.length), newAdmits: studs.filter((s) => s.joinedOn.startsWith(monthStart)).length },
    cluster: { occupied: c.occupied, available: c.available, repair: c.maintenance, reserved: c.reserved, fillRate: pct(c.occupied, c.capacity), seats: db.seats.filter((s) => inScope(bid, s.branchId)).map((s) => ({ code: s.code, status: s.status })) },
    attendance: { checkedIn: new Set(todayIn.map((x) => x.studentId)).size, inside: todayIn.filter((x) => !x.checkOut).length, out: todayIn.filter((x) => x.checkOut).length, shifts: ['Morning', 'Afternoon', 'Evening', 'Full Day'].map((s) => ({ name: `${s} shift`, pct: shiftPct(s) })) },
    collection: { total: collectedIn(period, bid), bars, note: best.value ? `Highest collection (last 7 days): ${best.day}` : 'No collections in the last 7 days' },
    dues: { total: sum(dues.map((d) => d.balance)), students: new Set(dues.map((d) => d.studentId)).size, items: dues.slice(0, 3).map((d) => { const late = Math.max(0, daysBetween(d.dueDate, TODAY)); return { initials: d.studentName.split(' ').map((w) => w[0]).join('').slice(0, 2), name: d.studentName, seat: `Seat ${d.seatCode ?? '—'} • ${getStudent(d.studentId).shift}`, amount: d.balance, tag: late ? `${late} day${late > 1 ? 's' : ''} overdue` : 'Due soon', tone: late ? 'danger' as const : 'warning' as const }; }) },
    renewals: { count: expiring.length, items: expiring.slice(0, 3).map((s) => ({ name: s.fullName, seat: `Seat ${s.seatCode ?? '—'}`, expires: `Expires ${formatDate(s.validTill, false)}` })) },
    peakHours: hours.map((x) => ({ hour: `${String(x.h % 12 || 12).padStart(2, '0')} ${x.h >= 12 ? 'PM' : 'AM'}`, pct: pct(x.n, maxH) })), activity: activityFor(bid, 5),
    branches: db.branches.map((b) => { const bc = seatCounts(b.id); return { id: b.id, name: b.name, occupancyPct: pct(bc.occupied, bc.capacity), students: db.students.filter((s) => s.branchId === b.id).length, collected: collectedIn(period, b.id), outstanding: outstandingOf(undefined, b.id) }; }),
  };
}
export function ownerStudents(f: { branchId?: string; status?: string; q?: string }): OwnerStudentRow[] {
  const q = f.q?.trim().toLowerCase();
  return db.students.filter((s) => inScope(f.branchId, s.branchId) && (!f.status || f.status === 'all' || s.status === f.status) && (!q || s.fullName.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.phone.includes(q))).map(rowOf);
}
export function ownerStudentDetail(id: string): OwnerStudentDetail {
  const s = getStudent(id);
  return { student: rowOf(s), dues: db.dues.filter((d) => d.studentId === id), payments: db.payments.filter((p) => p.studentId === id), activity: activityFor(undefined, 8, id), attendanceDays: attendanceStats(id).days.size };
}
export function financeReport(f: { branchId?: string; period?: Period }): FinanceReport {
  const period = f.period ?? '30d', bid = f.branchId ?? 'all';
  const pays = db.payments.filter((p) => inPeriod(p.paidAt, period) && inScope(bid, branchOf(p.studentId))), dues = db.dues.filter((d) => inScope(bid, branchOf(d.studentId)));
  return { period, invoiced: sum(dues.map((d) => d.amount)), collected: sum(pays.map((p) => p.amount)), outstanding: sum(dues.filter((d) => d.status !== 'PAID').map((d) => d.balance)), paymentCount: pays.length,
    byBranch: db.branches.filter((b) => inScope(bid, b.id)).map((b) => ({ branchId: b.id, name: b.name, collected: collectedIn(period, b.id), outstanding: outstandingOf(undefined, b.id) })),
    payments: pays.map((p) => ({ ...p, branchName: branchName(branchOf(p.studentId)) })), dues: dues.map((d) => ({ ...d, branchName: branchName(branchOf(d.studentId)) })) };
}
export function capacityReport(branchId?: string): CapacityReport { const c = seatCounts(branchId); return { total: c.capacity, occupied: c.occupied, available: c.available, reserved: c.reserved, maintenance: c.maintenance, utilisationPct: pct(c.occupied, c.capacity), rooms: roomCapacities(branchId) }; }
export function attendanceReport(f: { branchId?: string; period?: Period }): AttendanceReport {
  const period = f.period ?? '7d', bid = f.branchId ?? 'all', pool = db.students.filter((s) => inScope(bid, s.branchId) && s.status !== 'EXPIRED');
  const trend = Array.from({ length: 7 }, (_, i) => { const d = addDays(TODAY, i - 6); return { date: d, present: new Set(db.checkIns.filter((x) => x.checkIn.startsWith(d) && inScope(bid, branchOf(x.studentId))).map((x) => x.studentId)).size }; });
  const byBranch = db.branches.filter((b) => inScope(bid, b.id)).map((b) => { const p = pool.filter((s) => s.branchId === b.id), r = p.map((s) => attendanceStats(s.id)); return { branchId: b.id, name: b.name, eligible: sum(r.map((x) => x.eligible)), present: sum(r.map((x) => x.days.size)), ratePct: pct(sum(r.map((x) => x.days.size)), sum(r.map((x) => x.eligible))) }; });
  return { period, eligibleStudents: pool.length, presentToday: trend[6].present, ratePct: pct(sum(byBranch.map((b) => b.present)), sum(byBranch.map((b) => b.eligible))), trend, byBranch,
    lowAttendance: pool.map((s) => ({ id: s.id, name: s.fullName, branchName: branchName(s.branchId), ratePct: attendanceStats(s.id).rate })).filter((x) => x.ratePct < 75).sort((a, b) => a.ratePct - b.ratePct) };
}
export function facilityReport(branchId?: string): FacilityReport {
  const ts = db.tickets.filter((t) => inScope(branchId, t.branchId)), n = (s: string) => ts.filter((t) => t.status === s).length;
  const res = ts.filter((t) => t.resolvedAt).map((t) => (Date.parse(t.resolvedAt!) - Date.parse(t.createdAt)) / 36e5);
  const group = (key: (t: TicketRecord) => string) => Object.entries(ts.reduce<Record<string, number>>((a, t) => ({ ...a, [key(t)]: (a[key(t)] ?? 0) + 1 }), {}));
  return { total: ts.length, open: n('OPEN'), inProgress: n('IN_PROGRESS'), resolved: n('RESOLVED'), avgResolutionHours: res.length ? Math.round((sum(res) / res.length) * 10) / 10 : null,
    byCategory: group((t) => t.category).map(([category, count]) => ({ category, count })), byPriority: group((t) => t.priority).map(([priority, count]) => ({ priority, count })),
    byBranch: db.branches.filter((b) => inScope(branchId, b.id)).map((b) => ({ branchId: b.id, name: b.name, open: ts.filter((t) => t.branchId === b.id && t.status !== 'RESOLVED').length, resolved: ts.filter((t) => t.branchId === b.id && t.status === 'RESOLVED').length })) };
}
export function renewalsReport(branchId?: string): RenewalsReport {
  const rows = ownerStudents({ branchId });
  return { active: rows.filter((r) => r.status === 'ACTIVE'), expiring: rows.filter((r) => r.status === 'EXPIRING'), expired: rows.filter((r) => r.status === 'EXPIRED'),
    history: db.membershipHistory.filter((h) => inScope(branchId, branchOf(h.studentId))).map((h) => ({ ...h, studentName: getStudent(h.studentId).fullName, branchName: branchName(branchOf(h.studentId)) })) };
}
