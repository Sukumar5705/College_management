import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Armchair, Archive, Clock, HelpCircle, Info, Quote, UserCog, FileClock, X } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { Timeline } from '../../components/shared/Timeline';
import { Card } from '../../components/ui/Card';
import { IconButton } from '../../components/ui/IconButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapRequestStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatDateTime } from '../../utils/date';
import './requests.css';

export const RequestDetailPage: React.FC = () => {
  const { requestId = '' } = useParams();
  const navigate = useNavigate();
  const state = useAsync(() => repositories.requests.get(requestId), [requestId]);
  const [cancelling, setCancelling] = useState(false);
  const cancel = async () => { setCancelling(true); await repositories.requests.cancel(requestId); state.reload(); setCancelling(false); };
  return (
    <div className="stack">
      <AppBar title="Request Details" centered actions={<IconButton aria-label="Help" variant="muted" size="sm" icon={<HelpCircle size={18} />} />} />
      <AsyncBoundary state={state}>
        {(r) => (
          <>
            <Card padding="lg">
              <div className="req-card__head" style={{ paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--color-border)' }}>
                <span className="tile tile--round"><Armchair size={18} /></span>
                <div><h3>{r.title}</h3><p>{r.code}</p></div><span className="badge-end"><StatusBadge {...mapRequestStatus(r.status)} /></span>
              </div>
              <div className="kv-grid" style={{ marginTop: 'var(--space-4)' }}>
                <div><span>Submitted Date</span><b>{formatDateTime(r.submittedAt)}</b></div><div><span>Library Hall</span><b>{r.location}</b></div>
              </div>
            </Card>
            <Card padding="lg">
              <div className="row row--between" style={{ marginBottom: 'var(--space-3)' }}><h3 className="h-title" style={{ fontSize: 'var(--font-size-lg)' }}>Request Summary</h3><StatusBadge variant="neutral" label="Relocation" /></div>
              <Card variant="silver" padding="md">
                <div className="kv-grid"><span>Current Seat</span><span>Requested Seat</span></div>
                <div className="seat-swap"><div>{r.currentSeat}<Armchair size={14} /></div><span className="arrow"><ArrowRight size={14} /></span><div>{r.requestedSeat}<Clock size={14} color="#D9921A" /></div></div>
                <div className="kv-grid" style={{ marginTop: 'var(--space-3)' }}><div><span>Current Zone</span><b>{r.currentZone}</b></div><div><span>Target Zone</span><b>{r.targetZone}</b></div></div>
              </Card>
              <p className="eyebrow" style={{ margin: 'var(--space-4) 0 var(--space-2)', textTransform: 'none', letterSpacing: 0, fontWeight: 500 }}>Submitted Reason</p>
              <div className="quote"><Quote size={14} style={{ flexShrink: 0 }} />“{r.reason}”</div>
              <div className="stack" style={{ gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
                <div className="kv"><span>Shift Allocation</span><b>{r.shiftAllocation}</b></div><div className="kv"><span>Hall Category</span><b>{r.hallCategory}</b></div>
              </div>
            </Card>
            <Card padding="lg">
              <div className="row row--between" style={{ marginBottom: 'var(--space-4)' }}><h3 className="h-title" style={{ fontSize: 'var(--font-size-lg)' }}>Request Timeline</h3><span className="u-text-secondary" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-status-warning-text)' }}>Step 2 of 3</span></div>
              <Timeline events={r.timeline.map((t) => ({ label: t.label, timestamp: t.at ?? '', state: t.state }))} />
              <div className="note" style={{ marginTop: 'var(--space-4)' }}><Clock size={14} style={{ flexShrink: 0 }} />Library administrators typically resolve seat relocation inquiries within 24 hours.</div>
            </Card>
            <Card padding="lg">
              <h3 className="h-title" style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-2)' }}>Audit History</h3>
              {r.audit.map((a, i) => (
                <div key={a.title} className="audit">
                  <span className="tile tile--round" style={{ width: 32, height: 32 }}>{[<FileClock key="a" size={14} />, <UserCog key="b" size={14} />, <Archive key="c" size={14} />][i % 3]}</span>
                  <div style={{ flex: 1 }}><h4>{a.title}<small style={a.active ? { color: 'var(--color-status-success-text)' } : undefined}>{a.time}</small></h4><p>{a.by}</p><p style={{ color: 'var(--color-text-primary)' }}>{a.body}</p></div>
                </div>
              ))}
              <div className="note" style={{ flexDirection: 'column', marginTop: 'var(--space-3)' }}><b style={{ color: 'var(--color-text-primary)', display: 'flex', gap: 6, alignItems: 'center' }}><Info size={14} />Resolution Protocol</b>Once approved, your digital pass will update automatically with manager confirmation comments. If rejected, alternate open desks and feedback will appear directly in this panel.</div>
            </Card>
            {r.status === 'PENDING_REVIEW' && <button className="cancel-btn" disabled={cancelling} onClick={cancel}><X size={14} style={{ verticalAlign: -2 }} /> Cancel Request</button>}
            <p className="footnote">Cancelling will immediately release your place in the allocation queue.</p>
            <button className="link-btn" style={{ alignSelf: 'center' }} onClick={() => navigate('/requests')}>Back to requests</button>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};
export default RequestDetailPage;
