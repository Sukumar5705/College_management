import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChartColumn, GraduationCap, Grid2x2, Pause, QrCode, UserPlus, Wallet } from 'lucide-react';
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
import '../student-home/student-home.css';
import './owner.css';

const MINI = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'A11', 'A12'];
const HOLD = new Set(['A06']), OPEN = new Set(['A03', 'A09', 'A12']);

export const OwnerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.dashboard.getOwner());
  return (
    <div className="stack stack--wide own own--grid">
      <PageHeader className="page-header--flush desktop-hidden" title="Abhyasika" subtitle="Owner Dashboard"
        leading={<span className="home-brand tile tile--dark" style={{ borderRadius: 12 }}><GraduationCap size={18} /></span>}
        actions={<><IconButton aria-label="Notifications" size="sm" showDot icon={<Bell size={14} />} /><IconButton aria-label="Profile" size="sm" variant="dark" icon={<span style={{ fontSize: 10 }}>TP</span>} /></>} />
      <AsyncBoundary state={state}>
        {(d) => {
          const maxBar = Math.max(...d.collection.bars.map((b) => b.value));
          return (
            <>
              <div className="own-hdr"><div><h2 className="h-title" style={{ fontSize: 'var(--font-size-xl)' }}>Good morning, {d.ownerFirstName} 👋</h2><small>Here's how your Abhyasika is running today.</small></div><span className="live">● Live Mode</span></div>
              <div className="own-chips"><StatusBadge variant="neutral" label={d.dateLabel} /><StatusBadge variant="neutral" label={`${d.branch} ▾`} /></div>
              <SectionHeader title="Key Metrics" actionLabel="Swipe for more" />
              <div className="own-kpi">
                <Card padding="md"><small>Seat Occupancy</small><div className="row row--between"><big>{d.occupancy.percent}%</big><ProgressRing value={d.occupancy.percent} size={44} thickness={5} /></div><small>{d.occupancy.occupied} of {d.occupancy.capacity} seats full</small><br /><span className="delta">{d.occupancy.delta}</span></Card>
                <Card padding="md"><small>Active Enrolled</small><big>{d.enrolled.count}</big><small>Total roster strength</small><br /><span className="delta">{d.enrolled.delta}</span></Card>
              </div>
              <div className="own-kpi3">
                <Card variant="silver" padding="md"><small>RENEWALS</small><b>{d.kpis.renewals}</b><small>Next 7 days</small></Card>
                <Card variant="silver" padding="md"><small>TODAY'S IN</small><b>{d.kpis.todayIn}</b><small style={{ color: 'var(--color-status-success-text)' }}>{d.kpis.presentPct}% present</small></Card>
                <Card variant="silver" padding="md"><small>NEW ADMITS</small><b>{d.kpis.newAdmits}</b><small>This month</small></Card>
              </div>
              <Card padding="md">
                <div className="own-sec"><div><h3>Seat Occupancy</h3><small>Live visual cluster overview</small></div><StatusBadge variant="neutral" label="Today • All Shifts" /></div>
                <div className="own-legend"><span><b>{d.cluster.occupied}</b>Occupied</span><span><b>{d.cluster.available}</b>Available</span><span><b style={{ color: 'var(--color-status-warning-text)' }}>{d.cluster.repair}</b>Repair</span><span><b>{d.cluster.fillRate}%</b>Fill Rate</span></div>
                <div className="mini-grid">{MINI.map((c) => <span key={c} className={HOLD.has(c) ? 'hold' : OPEN.has(c) ? 'open' : ''}>{c}</span>)}</div>
                <button className="link-wide" onClick={() => navigate('/owner/seats')}>View Interactive Seat Map →</button>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Today's Attendance</h3><small>Real-time check-in flow</small></div><IconButton aria-label="Scan" size="sm" icon={<QrCode size={14} />} /></div>
                <div style={{ fontSize: 28, fontWeight: 700 }}>{d.attendance.checkedIn} <small>students checked in</small></div>
                <div className="own-chips" style={{ margin: '8px 0' }}><StatusBadge variant="success" label={`Inside now: ${d.attendance.inside}`} /><StatusBadge variant="neutral" label={`Checked out: ${d.attendance.out}`} /></div>
                {d.attendance.shifts.map((s) => <div key={s.name} style={{ marginTop: 8 }}><div className="row row--between"><small>{s.name}</small><small>{s.pct}%</small></div><ProgressBar variant="compact" value={s.pct} /></div>)}
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Collection Overview <StatusBadge variant="neutral" label="Owner" /></h3></div></div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{formatRupees(d.collection.total)}</div><small style={{ color: 'var(--color-status-success-text)' }}>{d.collection.delta}</small>
                <div className="bars">{d.collection.bars.map((b) => <div key={b.day} className={b.value === maxBar ? 'peak' : ''}><i style={{ height: `${(b.value / maxBar) * 80}%` }} />{b.day}</div>)}</div>
                <small>{d.collection.note}</small>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Pending Dues</h3><small>{formatRupees(d.dues.total)} across {d.dues.students} students</small></div><StatusBadge variant="rejected" label="Requires Alert" /></div>
                {d.dues.items.map((i) => (<div key={i.name} className="due-card"><span className="avatar-i">{i.initials}</span><div><b>{i.name}</b><small>{i.seat}</small></div><div style={{ textAlign: 'right' }}><b>{formatRupees(i.amount)}</b><StatusBadge variant={i.tone === 'danger' ? 'rejected' : 'warning'} label={i.tag} /></div></div>))}
                <button className="link-wide">View All Dues ({d.dues.students}) →</button>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Upcoming Renewals</h3><small>Next expirations pipeline</small></div><span className="tile tile--dark tile--round" style={{ width: 24, height: 24, fontSize: 10 }}>{d.renewals.count}</span></div>
                {d.renewals.items.map((r) => <div key={r.name} className="due-card"><div><b>{r.name}</b><small>{r.seat}</small></div><StatusBadge variant="info" label={r.expires} /></div>)}
                <button className="link-wide">View Renewals ›</button>
              </Card>
              <Card padding="md">
                <div className="own-sec"><div><h3>Peak Hours</h3><small>Based on check-in frequency</small></div></div>
                {d.peakHours.map((h) => { const peak = h.pct === Math.max(...d.peakHours.map((x) => x.pct)); return <div key={h.hour} className={`hbar ${peak ? 'hbar--peak' : ''}`}><span>{h.hour}</span><ProgressBar variant="compact" value={h.pct} /><span>{h.pct}%</span></div>; })}
                <small>Maximum library rush occurs between <b>07:30 AM - 09:30 AM</b></small>
              </Card>
              <section>
                <SectionHeader title="Quick Actions" actionLabel="Fast dispatch" />
                <div className="own-quick">{[[<UserPlus size={16} key="1" />, 'Add Student', true], [<Grid2x2 size={16} key="2" />, 'Manage Seats'], [<Wallet size={16} key="3" />, 'Record Fee'], [<QrCode size={16} key="4" />, 'Attendance'], [<Pause size={16} key="5" />, 'Pause Req'], [<ChartColumn size={16} key="6" />, 'Reports']].map(([i, t, dark]) => (
                  <button key={t as string}><span className={`tile tile--round ${dark ? 'tile--dark' : ''}`}>{i as React.ReactNode}</span>{t as string}</button>))}</div>
              </section>
              <Card padding="md"><ActivityFeed title="Recent Activity" items={d.activity.map((a) => toActivityItem(a, 'owner'))} /></Card>
              
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
export default OwnerDashboard;
