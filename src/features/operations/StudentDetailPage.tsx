import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LogIn, Wallet } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapFeeStatus, mapMembershipStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatRupees } from '../../utils/currency';
import { formatDate, formatTime } from '../../utils/date';
import './staff.css';

export const StudentDetailPage: React.FC = () => {
  const { studentId = '' } = useParams();
  const navigate = useNavigate();
  const state = useAsync(() => repositories.staff.getStudentProfile(studentId), [studentId]);
  return (
    <div className="stack">
      <AppBar title="Student" backTo="/staff/students" onProfile={() => navigate('/staff/settings')} />
      <AsyncBoundary state={state}>
        {({ student: s, dues, payments, checkIns }) => {
          const open = dues.filter((d) => d.status !== 'PAID');
          return (<>
            <Card padding="lg">
              <div className="row"><Avatar name={s.fullName} size="large" /><div style={{ flex: 1 }}><h2 className="h-title" style={{ fontSize: 'var(--font-size-lg)' }}>{s.fullName}</h2><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>{s.code}</p></div><StatusBadge {...mapMembershipStatus(s.status)} /></div>
              <div className="kv-grid" style={{ marginTop: 'var(--space-4)' }}>
                <div><span>Phone</span><b>{s.phone}</b></div><div><span>Email</span><b style={{ wordBreak: 'break-all' }}>{s.email}</b></div>
                <div><span>Seat</span><b>{s.seatCode ?? 'Not assigned'}</b></div><div><span>Shift</span><b>{s.shift}</b></div>
                <div><span>Plan</span><b>{s.plan}</b></div><div><span>Valid till</span><b>{formatDate(s.validTill)}</b></div>
              </div>
              <div className="duo" style={{ marginTop: 'var(--space-4)' }}>
                <Button leadingIcon={<Wallet size={14} />} disabled={open.length === 0} onClick={() => navigate('/staff/fees')}>Collect Fee</Button>
                <Button variant="secondary" leadingIcon={<LogIn size={14} />} onClick={() => navigate(`/staff/check-in?code=${s.code}`)}>Check-in</Button>
              </div>
            </Card>
            <section><SectionHeader title="Dues" />
              <Card padding="md">{dues.length === 0 ? <p className="u-text-secondary">No invoices.</p> : dues.map((d) => (
                <div key={d.id} className="srow srow--static"><div style={{ flex: 1 }}><b>{d.title}</b><small>Due {formatDate(d.dueDate)}</small></div><div style={{ textAlign: 'right' }}><b>{formatRupees(d.amount)}</b><StatusBadge {...mapFeeStatus(d.status)} /></div></div>))}</Card></section>
            <section><SectionHeader title="Payments recorded today" />
              <Card padding="md">{payments.length === 0 ? <p className="u-text-secondary">No payments recorded today.</p> : payments.map((p) => (
                <div key={p.id} className="srow srow--static"><div style={{ flex: 1 }}><b>{p.title}</b><small>#{p.receiptNo} • {p.method} • {formatTime(p.paidAt)}</small></div><b>{formatRupees(p.amount)}</b></div>))}</Card></section>
            <section><SectionHeader title="Today's attendance" />
              <Card padding="md">{checkIns.length === 0 ? <p className="u-text-secondary">Not checked in today.</p> : checkIns.map((c) => (
                <div key={c.id} className="srow srow--static"><div style={{ flex: 1 }}><b>In {formatTime(c.checkIn)}</b><small>{c.checkOut ? `Out ${formatTime(c.checkOut)}` : 'Still inside'}</small></div><StatusBadge variant={c.checkOut ? 'neutral' : 'success'} label={c.checkOut ? 'Checked out' : 'Inside'} /></div>))}</Card></section>
          </>);
        }}
      </AsyncBoundary>
    </div>
  );
};
export default StudentDetailPage;
