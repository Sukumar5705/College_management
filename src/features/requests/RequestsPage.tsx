import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarRange, CheckCircle2, ChevronRight, Clock, Info, Plus, SlidersHorizontal, XCircle } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { FilterBar } from '../../components/shared/FilterBar';
import { EmptyState } from '../../components/shared/EmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { IconButton } from '../../components/ui/IconButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapRequestStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import type { RequestStatus } from '../../data/contracts/request';
import { REQUEST_ICON } from './requestUi';
import './requests.css';

const FOOT_ICON: Record<RequestStatus, React.ReactNode> = {
  PENDING_REVIEW: <Clock size={14} />, APPROVED: <CheckCircle2 size={14} />, REJECTED: <Info size={14} color="#DC2626" />, CANCELLED: <XCircle size={14} />,
};

export const RequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.requests.list());
  const [filter, setFilter] = useState('all');
  const counts = useMemo(() => {
    const l = state.data ?? [];
    const c = (s: RequestStatus) => l.filter((r) => r.status === s).length;
    return { all: l.length, pending: c('PENDING_REVIEW'), approved: c('APPROVED'), rejected: c('REJECTED') };
  }, [state.data]);
  return (
    <div className="stack">
      <AppBar title="Requests" actions={<IconButton aria-label="Filters" variant="muted" size="sm" icon={<SlidersHorizontal size={18} />} />} />
      <AsyncBoundary state={state}>
        {(list) => {
          const shown = list.filter((r) => filter === 'all' || { pending: 'PENDING_REVIEW', approved: 'APPROVED', rejected: 'REJECTED' }[filter] === r.status);
          return (
            <>
              <FilterBar activeValue={filter} onChange={setFilter} options={[
                { value: 'all', label: 'All', count: counts.all }, { value: 'pending', label: 'Pending', count: counts.pending },
                { value: 'approved', label: 'Approved', count: counts.approved }, { value: 'rejected', label: 'Rejected', count: counts.rejected }]} />
              <div className="req-banner"><span><b>{counts.pending} Active Request</b> in review</span><span style={{ margin: 0 }}>{counts.approved + counts.rejected} Resolved</span></div>
              {shown.length === 0 && <EmptyState title="No requests here" description="Requests with this status will appear in this list." />}
              {shown.map((r) => (
                <Card key={r.id} variant="interactive" padding="md" onClick={() => navigate(`/requests/${r.id}`)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(`/requests/${r.id}`)}>
                  <div className="req-card__head">
                    <span className="tile tile--round">{REQUEST_ICON[r.type]}</span>
                    <div><h3>{r.title}</h3><p>{r.subtitle}</p></div>
                    <span className="badge-end"><StatusBadge {...mapRequestStatus(r.status)} /></span>
                  </div>
                  <div className="req-card__pill"><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{r.type === 'PAUSE' && <CalendarRange size={14} />}{r.from}{r.to && <> → {r.to}</>}</span>{r.tag && <em>{r.tag}</em>}</div>
                  <div className="req-card__foot"><span>{FOOT_ICON[r.status]}{r.footer}</span><ChevronRight size={14} /></div>
                </Card>
              ))}
              <Button size="lg" fullWidth leadingIcon={<Plus size={18} />} onClick={() => navigate('/requests/new')}>New Request</Button>
              <p className="footnote">Desk staff typically responds within 24 hours.</p>
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
export default RequestsPage;
