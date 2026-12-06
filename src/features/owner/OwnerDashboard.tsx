import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChartColumn, GraduationCap, Grid2x2, QrCode, UserPlus, Wallet } from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { ActivityFeed } from '../../components/shared/ActivityFeed';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { Card } from '../../components/ui/Card';
import { IconButton } from '../../components/ui/IconButton';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatRupees } from '../../utils/currency';
import { toActivityItem } from '../operations/activityMapper';
import { DemoNote, OwnerFilters } from './ownerShared';
import { useOwnerFilters } from '../../hooks/useOwnerFilters';
import '../student-home/student-home.css';
import './owner.css';

const SEAT_CLASS: Record<string, string> = { occupied: '', available: 'open', reserved: 'hold', maintenance: 'open', selected: '' };

export const OwnerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const f = useOwnerFilters();
  const state = useAsync(() => repositories.dashboard.getOwner({ branchId: f.branchId, period: f.period }), [f.branchId, f.period]);
  return (
    <div className="stack stack--wide own own--grid">
      <PageHeader className="page-header--flush desktop-hidden" title="Abhyasika" subtitle="Owner Dashboard"
        leading={<span className="home-brand tile tile--dark" style={{ borderRadius: 12 }}><GraduationCap size={18} /></span>}
        actions={<IconButton aria-label="Notifications" size="sm" icon={<Bell size={14} />} onClick={() => navigate('/owner/facility')} />} />
      <AsyncBoundary state={state}>
        {(d) => {
          const maxBar = Math.max(1, ...d.collection.bars.map((b) => b.value));
          const topHour = d.peakHours.reduce((a, b) => (b.pct > a.pct ? b : a), d.peakHours[0]);
          return (
            <>
              <div className="own-hdr"><div><h2 className="h-title" style={{ fontSize: 'var(--font-size-xl)' }}>Good morning, {d.ownerFirstName}</h2><small>Business overview • {d.scopeLabel} • {d.periodLabel}</small></div><span className="note">Demo data</span></div>
              <div className="own-chips"><OwnerFilters f={f} /></div>
              <SectionHeader title="Key Metrics" />
              <div className="own-kpi">
                <Card padding="md"><small>Seat Occupancy</small><div className="row row--between"><big>{d.occupancy.percent}%</big><ProgressRing value={d.occupancy.percent} size={44} thickness={5} /></div><small>{d.occupancy.occupied} of {d.occupancy.capacity} seats occupied</small></Card>
                <Card padding="md"><small>Active Students</small><big>{d.enrolled.count}</big><small>Active + expiring memberships</small><br /><span className="delta">{d.enrolled.newThisMonth} joined this month</span></Card>
              </div>
              <div className="own-kpi3">
                <Card variant="silver" padding="md"><small>EXPIRING ≤ 7 DAYS</small><b>{d.kpis.renewals}</b><small>Renewals due</small></Card>
                <Card variant="silver" padding="md"><small>CHECKED IN TODAY</small><b>{d.kpis.todayIn}</b><small>{d.kpis.presentPct}% of active students</small></Card>
                <Card variant="silver" padding="md"><small>NEW ADMITS</small><b>{d.kpis.newAdmits}</b><small>This month</small></Card>
              </div>
              <Card padding="md">
                <div className="own-sec"><div><h3>Seat Occupancy</h3><small>{d.scopeLabel}</small></div><StatusBadge variant="neutral" label="Current" /></div>
                <div className="own-legend"><span><b>{d.cluster.occupied}</b>Occupied</span><span><b>{d.cluster.available}</b>Available</span><span><b>{d.cluster.reserved}</b>Reserved</span><span><b style={{ color: 'var(--color-status-warning-text)' }}>{d.cluster.repair}</b>Maintenance</span><span><b>{d.cluster.fillRate}%</b>Fill Rate</span></div>
                <div className="mini-grid">{d.cluster.seats.slice(0, 24).map((s) => <span key={s.code} className={SEAT_CLASS[s.status]} title={s.status}>{s.code}</span>)}</div>
                <button className="link-wide" onClick={() => navigate('/owner/seats')}>Open capacity report →</button>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Today's Attendance</h3><small>Check-ins recorded today</small></div><IconButton aria-label="Open attendance report" size="sm" icon={<QrCode size={14} />} onClick={() => navigate('/owner/attendance')} /></div>
                <div style={{ fontSize: 28, fontWeight: 700 }}>{d.attendance.checkedIn} <small>students checked in</small></div>
                <div className="own-chips" style={{ margin: '8px 0' }}><StatusBadge variant="success" label={`Inside now: ${d.attendance.inside}`} /><StatusBadge variant="neutral" label={`Checked out: ${d.attendance.out}`} /></div>
                {d.attendance.shifts.map((s) => <div key={s.name} style={{ marginTop: 8 }}><div className="row row--between"><small>{s.name}</small><small>{s.pct}%</small></div><ProgressBar variant="compact" value={s.pct} /></div>)}
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Collections</h3><small>{d.periodLabel} • simulated payments</small></div></div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{formatRupees(d.collection.total)}</div>
                <div className="bars">{d.collection.bars.map((b) => <div key={b.day} className={b.value === maxBar && b.value > 0 ? 'peak' : ''} title={formatRupees(b.value)}><i style={{ height: `${(b.value / maxBar) * 80}%` }} />{b.day}</div>)}</div>
                <small>{d.collection.note}</small>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Pending Dues</h3><small>{formatRupees(d.dues.total)} across {d.dues.students} students</small></div>{d.dues.total > 0 && <StatusBadge variant="rejected" label="Outstanding" />}</div>
                {d.dues.items.map((i) => (<div key={i.name} className="due-card"><span className="avatar-i">{i.initials}</span><div><b>{i.name}</b><small>{i.seat}</small></div><div style={{ textAlign: 'right' }}><b>{formatRupees(i.amount)}</b><StatusBadge variant={i.tone === 'danger' ? 'rejected' : 'warning'} label={i.tag} /></div></div>))}
                <button className="link-wide" onClick={() => navigate(`/owner/fees?branch=${f.branchId}`)}>View all dues ({d.dues.students}) →</button>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Upcoming Renewals</h3><small>Memberships ending within 7 days</small></div><span className="tile tile--dark tile--round" style={{ width: 24, height: 24, fontSize: 10 }}>{d.renewals.count}</span></div>
                {d.renewals.items.length === 0 && <p className="note">No renewals due this week.</p>}
                {d.renewals.items.map((r) => <div key={r.name} className="due-card"><div><b>{r.name}</b><small>{r.seat}</small></div><StatusBadge variant="info" label={r.expires} /></div>)}
                <button className="link-wide" onClick={() => navigate(`/owner/memberships?branch=${f.branchId}`)}>View renewals ›</button>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Peak Hours</h3><small>Share of busiest 2-hour block (all recorded check-ins)</small></div></div>
                {d.peakHours.map((h) => <div key={h.hour} className={`hbar ${h.pct === topHour.pct ? 'hbar--peak' : ''}`}><span>{h.hour}</span><ProgressBar variant="compact" value={h.pct} /><span>{h.pct}%</span></div>)}
              </Card>
              {f.branchId === 'all' && (
                <Card padding="md">
                  <div className="own-sec"><div><h3>Branch Comparison</h3><small>{d.periodLabel}</small></div></div>
                  {d.branches.map((b) => <div key={b.id} className="own-bar-row"><span>{b.name}</span><ProgressBar variant="compact" value={b.occupancyPct} /><span>{b.occupancyPct}%</span><small style={{ gridColumn: '1 / -1' }}>{b.students} students • {formatRupees(b.collected)} collected • {formatRupees(b.outstanding)} outstanding</small></div>)}
                </Card>
              )}
              <section>
                <SectionHeader title="Management shortcuts" />
                <div className="own-quick">{([[<UserPlus size={16} key="1" />, 'Students', '/owner/students', true], [<Grid2x2 size={16} key="2" />, 'Branches', '/owner/branches'], [<Wallet size={16} key="3" />, 'Finance', '/owner/fees'], [<QrCode size={16} key="4" />, 'Attendance', '/owner/attendance'], [<ChartColumn size={16} key="5" />, 'Facility', '/owner/facility'], [<ChartColumn size={16} key="6" />, 'Reports', '/owner/reports']] as [React.ReactNode, string, string, boolean?][]).map(([i, t, to, dark]) => (
                  <button key={t} onClick={() => navigate(to)}><span className={`tile tile--round ${dark ? 'tile--dark' : ''}`}>{i}</span>{t}</button>))}</div>
              </section>
              <Card padding="md"><ActivityFeed title="Recent Activity" items={d.activity.map((a) => toActivityItem(a, 'owner'))} /></Card>
              <DemoNote />
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
export default OwnerDashboard;
