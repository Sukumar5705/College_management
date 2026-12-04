import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bell, ChevronDown, QrCode, ReceiptText, ArrowLeftRight, SlidersHorizontal, User, UserPlus } from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { StatStrip } from '../../components/shared/StatStrip';
import { ActivityFeed } from '../../components/shared/ActivityFeed';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SeatLegend, SeatMatrix } from '../../components/shared/SeatMatrix';
import { Card } from '../../components/ui/Card';
import { IconButton } from '../../components/ui/IconButton';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatRupees } from '../../utils/currency';
import { toActivityItem } from './activityMapper';
import './operations.css';

export const OperationsDashboard: React.FC = () => {
  const navigate = useNavigate();
  const dash = useAsync(() => repositories.dashboard.getOperations());
  const map = useAsync(() => repositories.seating.getSeatMap());
  const [selected, setSelected] = React.useState<string | null>(null);
  return (
    <div className="stack stack--wide">
      <PageHeader className="page-header--flush ops-hdr desktop-hidden" title="Study Hub" subtitle="AMS Owner POS"
        leading={<IconButton aria-label="Back" icon={<ArrowLeft size={16} />} onClick={() => navigate(-1)} />}
        actions={<><IconButton aria-label="Filters" icon={<SlidersHorizontal size={16} />} /><IconButton aria-label="Notifications" showDot icon={<Bell size={16} />} /><IconButton aria-label="Profile" variant="dark" icon={<User size={16} />} onClick={() => navigate('/staff/settings')} /></>} />
      <AsyncBoundary state={dash}>
        {(d) => (
          <div className="desk-grid ops-cols">
            <div className="area-top stack"><div className="ops-greet"><div><h2>Good morning, {d.staffFirstName}</h2><p>Here's today's overview at a glance.</p></div><button className="pill-select pill-select--white">{d.month}<ChevronDown size={14} /></button></div>
            <div><p className="ops-big">{d.occupied} / {d.capacity}</p><p className="ops-dues"><b>{formatRupees(d.duesAmount)}</b> dues</p></div>
            <StatStrip labelFirst items={[{ label: 'Students', value: `${d.stats.active} active`, active: true }, { label: 'Present', value: `${d.stats.present} check-in` }, { label: 'Pending', value: `${d.stats.pending} students`, tone: 'muted' }]} />
            </div>
            <Card padding="lg" className="area-matrix">
              <div className="row row--between" style={{ alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
                <div><h3 style={{ fontSize: 'var(--font-size-lg)' }}>Seat Occupancy Matrix</h3><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>Ground Floor • Study Hall A</p></div>
                <button className="pill-select" onClick={() => navigate('/staff/seats')}>Manage seats<ChevronDown size={13} /></button>
              </div>
              <AsyncBoundary state={map}>{(m) => (<>
                <SeatMatrix map={m} selected={selected} selectable="all" onSelect={(c) => setSelected(selected === c ? null : c)} />
                <div className="ops-matrix__occ"><span>Shift Occupancy</span><b>{d.shiftOccupancy.occupied} / {d.shiftOccupancy.total} seats</b></div>
                <ProgressBar value={(d.shiftOccupancy.occupied / d.shiftOccupancy.total) * 100} />
                <SeatLegend totals={m.totals} />
              </>)}</AsyncBoundary>
            </Card>
            <section className="area-quick">
              <SectionHeader title="Quick Actions" actionLabel="Shortcuts" />
              <div className="quick-ops">
                {[{ t: 'Add Student', i: <UserPlus size={20} />, dark: true, to: '/staff/students/new' }, { t: 'Pay Fee', i: <ReceiptText size={20} />, to: '/staff/fees' }, { t: 'Scan QR', i: <QrCode size={20} />, to: '/staff/check-in' }, { t: 'Requests', i: <ArrowLeftRight size={20} />, badge: d.pendingRequests, to: '/staff/requests' }].map((q) => (
                  <button key={q.t} className="quick-op" onClick={() => navigate(q.to)}>{q.badge ? <span className="quick-op__badge">{q.badge}</span> : null}<span className={`tile tile--round ${q.dark ? 'tile--dark' : ''}`}>{q.i}</span>{q.t}</button>))}
              </div>
            </section>
            <Card padding="lg" className="area-act"><ActivityFeed className="ops-activity" title="Recent Activity" onViewAll={() => navigate('/staff/history')} items={d.activity.map((a) => toActivityItem(a))} /></Card>
            <Card padding="md" variant="interactive" className="pulse area-pulse" role="button" tabIndex={0}>
              <span className="pulse__bars"><i style={{ height: '40%' }} /><i style={{ height: '60%' }} /><i style={{ height: '90%' }} /><i style={{ height: '70%' }} /></span>
              <div style={{ flex: 1, minWidth: 0 }}><span className="eyebrow" style={{ display: 'block' }}>Optimization Pulse</span><span className="u-text-secondary u-truncate" style={{ fontSize: 'var(--font-size-sm)', display: 'block' }}>{d.pulse}</span></div>
              <IconButton aria-label="Open pulse" size="sm" icon={<ArrowRight size={14} />} />
            </Card>
          </div>
        )}
      </AsyncBoundary>
    </div>
  );
};
export default OperationsDashboard;
