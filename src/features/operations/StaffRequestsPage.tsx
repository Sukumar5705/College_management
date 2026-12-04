import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { EmptyState } from '../../components/shared/EmptyState';
import { FilterBar } from '../../components/shared/FilterBar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapRequestStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import type { StaffRequest } from '../../data/contracts/staff';
import { formatDateTime } from '../../utils/date';
import { REQUEST_ICON } from '../requests/requestUi';
import '../requests/requests.css';
import './staff.css';

const Item: React.FC<{ r: StaffRequest; onDone: () => void; goSeats: () => void }> = ({ r, onDone, goSeats }) => {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const decide = async (d: 'APPROVED' | 'REJECTED') => {
    setBusy(true); setError('');
    try { await repositories.staff.decideRequest(r.id, d, note); onDone(); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Card padding="md">
      <div className="req-card__head"><span className="tile tile--round">{REQUEST_ICON[r.type]}</span><div><h3>{r.studentName}</h3><p>{r.type.replace('_', ' ').toLowerCase()} • {r.code}</p></div><span className="badge-end"><StatusBadge {...mapRequestStatus(r.status)} /></span></div>
      <div className="req-card__pill"><span>{r.summary}</span>{r.seatCode && <em>Seat {r.seatCode}</em>}</div>
      <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>“{r.reason}”</p>
      <p className="u-text-tertiary" style={{ fontSize: 'var(--font-size-xs)', marginTop: 6 }}>Submitted {formatDateTime(r.submittedAt)}</p>
      {r.decisionNote && <div className="note" style={{ marginTop: 10 }}>Staff note: {r.decisionNote}</div>}
      {r.status === 'PENDING_REVIEW' && (<>
        {rejecting && <textarea className="reject-note" aria-label="Reason for rejection" placeholder="Reason for rejection (required)" value={note} onChange={(e) => setNote(e.target.value)} />}
        {error && <div className="result result--err" role="alert" style={{ marginTop: 10 }}>{error}</div>}
        <div className="decision">
          {rejecting ? <Button variant="danger" loading={busy} leadingIcon={<X size={14} />} onClick={() => void decide('REJECTED')}>Confirm reject</Button> : <Button variant="outline" leadingIcon={<X size={14} />} onClick={() => setRejecting(true)}>Reject</Button>}
          <Button loading={busy} leadingIcon={<Check size={14} />} onClick={() => void decide('APPROVED')}>Approve</Button>
        </div>
      </>)}
      {r.status === 'APPROVED' && r.type === 'SEAT_CHANGE' && (<div className="note" style={{ marginTop: 10, flexDirection: 'column' }}>Approval does not move the student. Update the allocation in Seats.<Button size="sm" variant="muted" onClick={goSeats}>Open seat map</Button></div>)}
    </Card>
  );
};

export const StaffRequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.staff.listRequests());
  const [filter, setFilter] = useState('PENDING_REVIEW');
  const all = state.data ?? [];
  const n = (s: string) => all.filter((r) => r.status === s).length;
  const shown = all.filter((r) => filter === 'all' || r.status === filter);
  return (
    <div className="stack">
      <AppBar title="Requests" backTo="/staff/dashboard" onProfile={() => navigate('/staff/settings')} />
      <FilterBar activeValue={filter} onChange={setFilter} options={[{ value: 'PENDING_REVIEW', label: 'Pending', count: n('PENDING_REVIEW') }, { value: 'APPROVED', label: 'Approved', count: n('APPROVED') }, { value: 'REJECTED', label: 'Rejected', count: n('REJECTED') }, { value: 'all', label: 'All' }]} />
      <AsyncBoundary state={state}>
        {() => shown.length === 0 ? <Card><EmptyState title="No requests" description="Nothing needs attention in this view." /></Card> : <>{shown.map((r) => <Item key={r.id} r={r} onDone={state.reload} goSeats={() => navigate('/staff/seats')} />)}</>}
      </AsyncBoundary>
    </div>
  );
};
export default StaffRequestsPage;
