import React from 'react';
import { ArrowLeftRight, CalendarCheck, ChevronRight, Clock, DoorOpen, Grid3x3, MapPin, Plus, Receipt, Settings2, Armchair } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { IconButton } from '../../components/ui/IconButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapFeeStatus, mapRequestStatus } from '../../components/ui/statusMappers';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { StatStrip } from '../../components/shared/StatStrip';
import { SectionHeader } from '../../components/shared/SectionHeader';
import type { StudentHomeData } from '../../data/contracts/dashboard';
import { formatRupees } from '../../utils/currency';

type Nav = (to: string) => void;

export const MySeatCard: React.FC<{ seat: StudentHomeData['seat']; navigate: Nav }> = ({ seat, navigate }) => (
  <Card padding="lg">
    <p className="eyebrow">My Seat <span style={{ margin: '0 6px' }}>•</span> <span style={{ color: 'var(--color-text-primary)', textTransform: 'none', letterSpacing: 0 }}>{seat.floorDesk}</span></p>
    <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-4)' }}>Assigned Desk</p>
    <div className="seat-card__desk">
      <div><strong>{seat.code}</strong><span>{seat.zone}</span></div>
      <span className="tile" style={{ width: 48, height: 48, borderRadius: 16, margin: 0, color: 'var(--color-text-primary)' }}><Armchair size={20} /></span>
    </div>
    <Card variant="silver" padding="md" className="seat-card__info">
      <div><small><Clock size={12} /> Shift</small><b>{seat.shift}</b><em>{seat.shiftWindow}</em></div>
      <div><small><DoorOpen size={12} /> Room</small><b>{seat.room}</b><em>{seat.roomName}</em></div>
      <div className="seat-card__branch"><small><MapPin size={12} /> Branch</small><b style={{ marginBottom: 0 }}>{seat.branch}</b></div>
    </Card>
    <div className="seat-card__actions">
      <Button leadingIcon={<Grid3x3 size={16} />} size="lg" onClick={() => navigate('/seats')}>View Seat</Button>
      <Button variant="outline" size="lg" onClick={() => navigate('/requests/new')}>Request Change</Button>
    </div>
  </Card>
);

export const MembershipCard: React.FC<{ data: StudentHomeData['membership']; onClick: () => void }> = ({ data, onClick }) => (
  <Card padding="md" variant="interactive" onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onClick()}>
    <div className="membership-row">
      <span className="tile tile--round"><Settings2 size={18} /></span>
      <h3>Membership</h3>
      <StatusBadge variant="neutral" label={data.plan} />
      <span style={{ marginLeft: 'auto' }}><IconButton aria-label="Open membership" variant="muted" size="sm" icon={<ChevronRight size={16} />} onClick={onClick} /></span>
    </div>
    <div className="membership-valid"><span>Valid until <b>{data.validUntil}</b></span><b>{data.daysRemaining} days remaining</b></div>
    <ProgressBar value={data.percentRemaining} />
  </Card>
);

export const FeesCard: React.FC<{ data: StudentHomeData['fees']; onClick: () => void }> = ({ data, onClick }) => {
  const s = mapFeeStatus(data.status);
  return (
    <Card padding="md" className="mini-card">
      <div className="row row--between"><h3>Fees</h3><StatusBadge {...s} /></div>
      <p className="big">{formatRupees(data.amount)}</p>
      <p className="sub">{data.dueLabel}</p>
      <hr /><p className="sub">Pay at desk or view details</p>
      <Button variant="muted" size="sm" trailingIcon={<ChevronRight size={14} />} onClick={onClick}>View Fees</Button>
    </Card>
  );
};

export const AttendanceCard: React.FC<{ data: StudentHomeData['attendance']; onClick: () => void }> = ({ data, onClick }) => (
  <Card padding="md" className="mini-card">
    <div className="row row--between"><h3>Attendance</h3><StatusBadge variant="neutral" label="This Month" /></div>
    <p className="big">{data.percent}% <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-status-success-text)', fontWeight: 600 }}>On Track</span></p>
    <StatStrip items={[{ label: 'Pres', value: `${data.present}d` }, { label: 'Abs', value: `${data.absent}d`, tone: 'danger' }, { label: 'Late', value: `${data.late}d`, tone: 'warning' }]} />
    <Button variant="muted" size="sm" trailingIcon={<ChevronRight size={14} />} onClick={onClick}>View Logs</Button>
  </Card>
);

export const QuickActions: React.FC<{ navigate: Nav }> = ({ navigate }) => {
  const items = [
    { icon: <Armchair size={18} />, title: 'My Seat', sub: 'Desk matrix', to: '/seats' },
    { icon: <Receipt size={18} />, title: 'Fees Ledger', sub: 'Receipts & dues', to: '/fees' },
    { icon: <CalendarCheck size={18} />, title: 'Attendance', sub: 'Daily check-ins', to: '/attendance' },
    { icon: <ArrowLeftRight size={18} />, title: 'New Request', sub: 'Swap / Locker', to: '/requests/new' },
  ];
  return (
    <section>
      <SectionHeader title="Quick Actions" />
      <div className="quick-grid">
        {items.map((i) => (
          <Card key={i.title} variant="interactive" padding="sm" onClick={() => navigate(i.to)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(i.to)}>
            <div className="quick-tile"><span className="tile">{i.icon}</span><div><b>{i.title}</b><small>{i.sub}</small></div></div>
          </Card>
        ))}
      </div>
    </section>
  );
};

export const RecentRequestCard: React.FC<{ data: NonNullable<StudentHomeData['recentRequest']>; navigate: Nav }> = ({ data, navigate }) => (
  <Card padding="lg">
    <div className="row row--between" style={{ marginBottom: 'var(--space-4)' }}>
      <h2 className="h-title" style={{ fontSize: 'var(--font-size-xl)' }}>Recent Request</h2>
      <button className="link-btn" onClick={() => navigate('/requests/new')}><Plus size={12} /> Create Request</button>
    </div>
    <Card variant="silver" padding="md" className="recent-req" role="button" tabIndex={0} onClick={() => navigate(`/requests/${data.id}`)}>
      <span className="tile tile--round" style={{ background: 'var(--color-surface)' }}><ArrowLeftRight size={16} /></span>
      <div style={{ flex: 1 }}>
        <h4>{data.title}</h4>
        <div style={{ margin: '6px 0' }}><StatusBadge {...mapRequestStatus(data.status)} /></div>
        <p>{data.route}</p><small>{data.submitted}</small>
      </div>
      <IconButton aria-label="Open request" size="sm" icon={<ChevronRight size={16} />} onClick={() => navigate(`/requests/${data.id}`)} />
    </Card>
  </Card>
);
