import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Building2, FileText, Flag, MoreVertical, Paperclip, Send, Wrench, Zap, Activity, ZoomIn, Camera, MessageSquare, ShieldCheck } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { Timeline } from '../../components/shared/Timeline';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { IconButton } from '../../components/ui/IconButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapTicketStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { TICKET_ICON } from './ticketUi';
import { formatTime } from '../../utils/date';
import './facilities.css';

export const TicketDetailPage: React.FC = () => {
  const { ticketId = '' } = useParams();
  const state = useAsync(() => repositories.facilityTickets.get(ticketId), [ticketId]);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const send = async () => { if (!note.trim()) return; setSending(true); await repositories.facilityTickets.addMessage(ticketId, note.trim()); setNote(''); setSending(false); state.reload(); };
  return (
    <div className="stack">
      <AppBar title="Ticket Details" actions={<IconButton aria-label="More" variant="muted" size="sm" icon={<MoreVertical size={18} />} />} />
      <AsyncBoundary state={state}>
        {(t) => (
          <>
            <div className="banner"><span className="tile tile--dark tile--round" style={{ width: 32, height: 32 }}><Activity size={14} /></span><div style={{ flex: 1 }}><b>PRIORITY MAINTENANCE ACTIVE</b>Estimated resolution within 2 hours • Tech on-site</div><Zap size={16} /></div>
            <Card padding="lg">
              <div className="row" style={{ alignItems: 'flex-start' }}><span className="tile tile--round">{TICKET_ICON[t.category]}</span>
                <div style={{ flex: 1 }}><h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 500 }}>Ticket #{t.number}</h3><small className="u-text-secondary">{t.categoryLabel}</small></div><StatusBadge {...mapTicketStatus(t.status)} /></div>
              <h2 className="h-title" style={{ margin: 'var(--space-4) 0 var(--space-2)' }}>{t.title}</h2>
              <p className="u-text-secondary row" style={{ gap: 8, fontSize: 'var(--font-size-sm)' }}><Building2 size={14} />{t.location}</p>
              <p className="u-text-secondary row" style={{ gap: 8, fontSize: 'var(--font-size-sm)', marginTop: 6 }}><Flag size={14} />Submitted 06 Oct • {formatTime(t.submittedAt)}</p>
              <div className="row" style={{ marginTop: 'var(--space-4)', gap: 8 }}><StatusBadge variant="rejected" label={`⚑ ${t.priority} Priority`} /><StatusBadge variant="neutral" label="🔒 Read-only Tracking" /></div>
            </Card>
            <Card padding="lg">
              <div className="row row--between" style={{ marginBottom: 'var(--space-3)' }}><b className="row" style={{ gap: 8, fontSize: 'var(--font-size-lg)' }}><FileText size={16} />Description & Evidence</b><small className="u-text-secondary">1 Attachment</small></div>
              <div className="note" style={{ fontStyle: 'italic', fontSize: 'var(--font-size-md)' }}>“{t.description}”</div>
              <div className="photo" style={{ marginTop: 'var(--space-3)' }}><IconButton aria-label="Zoom" size="sm" icon={<ZoomIn size={14} />} style={{ position: 'absolute', top: 10, right: 10 }} /><span><Camera size={12} />{t.attachmentLabel}</span></div>
            </Card>
            <Card padding="lg">
              <h3 className="row" style={{ gap: 8, fontSize: 'var(--font-size-lg)', fontWeight: 500 }}><Activity size={16} />Issue Timeline</h3><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)', margin: '4px 0 var(--space-4)' }}>Actively tracked by facility operations</p>
              <Timeline events={t.timeline.map((e) => ({ label: `${e.label}  ·  ${e.time}`, note: e.chip ? `${e.note} — ${e.chip}` : e.note, timestamp: '', state: e.state }))} />
            </Card>
            <Card padding="lg">
              <div className="row row--between" style={{ marginBottom: 'var(--space-3)' }}><b className="row" style={{ gap: 8, fontSize: 'var(--font-size-lg)' }}><MessageSquare size={16} />Staff Responses & Updates</b><StatusBadge variant="neutral" label={`${t.messages.length} Message${t.messages.length > 1 ? 's' : ''}`} /></div>
              <div className="stack" style={{ gap: 'var(--space-3)' }}>{t.messages.map((m, i) => (
                <div key={i} className="msg"><div className="msg__head"><span className="tile tile--dark tile--round"><ShieldCheck size={16} /></span><div><b>{m.author}</b> <StatusBadge variant="neutral" label={m.role} /><br /><small className="u-text-secondary">{m.time}</small></div></div>
                  <p>{m.body}</p>{m.footer && <p className="u-text-secondary row" style={{ gap: 6, fontSize: 'var(--font-size-sm)', marginTop: 8 }}><Wrench size={13} />{m.footer}</p>}</div>))}</div>
            </Card>
            <Card padding="lg">
              <h3 className="row" style={{ gap: 8, fontSize: 'var(--font-size-lg)', fontWeight: 500 }}><MessageSquare size={16} />Add Details or Follow-up</h3>
              <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)', margin: '4px 0 var(--space-3)' }}>Have more details or an update? You can message facility staff directly.</p>
              <textarea className="reply" aria-label="Follow-up note" placeholder="Write a note for the technician (e.g., ‘Compressor makes buzzing sound’)…" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="row row--between" style={{ marginTop: 'var(--space-3)' }}><button className="link-btn row" style={{ gap: 6, fontWeight: 500 }}><Paperclip size={14} />Add Photo</button><Button trailingIcon={<Send size={14} />} loading={sending} disabled={!note.trim()} onClick={send}>Send Message</Button></div>
            </Card>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};
export default TicketDetailPage;
