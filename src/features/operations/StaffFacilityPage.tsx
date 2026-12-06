import React, { useState } from 'react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { EmptyState } from '../../components/shared/EmptyState';
import { FilterBar } from '../../components/shared/FilterBar';
import { SearchBar } from '../../components/shared/SearchBar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapTicketStatus } from '../../components/ui/statusMappers';
import type { TicketStatus } from '../../data/contracts/facility-ticket';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import type { StaffTicket } from '../../services/repositories/staff.repository';
import { formatDateTime } from '../../utils/date';
import './staff.css';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export const StaffFacilityPage: React.FC = () => {
  const list = useAsync(() => repositories.staff.listTickets());
  const team = useAsync(() => repositories.staff.listBranchStaff());
  const [status, setStatus] = useState('open'), [q, setQ] = useState(''), [priority, setPriority] = useState('all'), [category, setCategory] = useState('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = (list.data ?? []).filter((t) => (status === 'all' || (status === 'open' ? t.status !== 'RESOLVED' : t.status === status)) && (priority === 'all' || t.priority === priority) && (category === 'all' || t.category === category)
    && (!q.trim() || [t.title, t.studentName, t.location, String(t.number)].some((x) => x.toLowerCase().includes(q.trim().toLowerCase()))));
  const categories = [...new Set((list.data ?? []).map((t) => t.category))];
  return (
    <div className="stack stack--wide">
      <AppBar title="Facility tickets" backTo="/staff/dashboard" />
      <SearchBar value={q} onChange={setQ} placeholder="Search ticket, student or location" />
      <FilterBar activeValue={status} onChange={setStatus} options={[{ value: 'open', label: 'Open + in progress' }, { value: 'OPEN', label: 'Open' }, { value: 'IN_PROGRESS', label: 'In progress' }, { value: 'RESOLVED', label: 'Resolved' }, { value: 'all', label: 'All' }]} />
      <div className="own-filters" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <label className="note">Priority <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}><option value="all">All</option><option value="High">High</option><option value="Normal">Normal</option></select></label>
        <label className="note">Category <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}><option value="all">All</option>{categories.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
      </div>
      <AsyncBoundary state={list}>
        {() => shown.length === 0 ? <Card><EmptyState title="No tickets" description="No tickets match these filters." /></Card> : (
          <Card padding="md">{shown.map((t) => (
            <button key={t.id} className="srow" onClick={() => setOpenId(t.id)}>
              <div><b>#{t.number} • {t.title}</b><small>{t.studentName} • {t.location} • {t.priority} priority{t.assigneeName ? ` • ${t.assigneeName}` : ' • Unassigned'}</small></div><StatusBadge {...mapTicketStatus(t.status)} />
            </button>))}</Card>)}
      </AsyncBoundary>
      {openId && <TicketModal id={openId} staff={team.data ?? []} onClose={() => setOpenId(null)} onChanged={list.reload} />}
    </div>
  );
};

const TicketModal: React.FC<{ id: string; staff: { id: string; fullName: string }[]; onClose: () => void; onChanged: () => void }> = ({ id, staff, onClose, onChanged }) => {
  const state = useAsync(() => repositories.staff.getTicket(id), [id]);
  const [comment, setComment] = useState(''), [note, setNote] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<StaffTicket>) => { setBusy(true); setErr(''); try { await fn(); state.reload(); onChanged(); setComment(''); } catch (e) { setErr(msg(e)); } finally { setBusy(false); } };
  const t = state.data;
  const move = (s: TicketStatus, label: string) => <Button size="sm" variant={s === 'RESOLVED' ? 'primary' : 'outline'} disabled={busy} onClick={() => run(() => repositories.staff.setTicketStatus(id, s, note))}>{label}</Button>;
  return (
    <Modal open title={t ? `Ticket #${t.number}` : 'Ticket'} onClose={onClose} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {!t ? <p className="note">{state.error?.message ?? 'Loading…'}</p> : (
        <>
          <div><b>{t.title}</b> <StatusBadge {...mapTicketStatus(t.status)} /><p className="note">{t.studentName} • {t.branchName} • {t.location} • {t.category} • {t.priority} priority</p><p>{t.description}</p>{t.attachmentLabel && <p className="note">Attachment (demo, not uploaded): {t.attachmentLabel}</p>}</div>
          <label className="note">Assigned to <select aria-label="Assignee" value={t.assigneeId ?? ''} disabled={busy} onChange={(e) => e.target.value && run(() => repositories.staff.assignTicket(id, e.target.value))}><option value="">Unassigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.fullName}</option>)}</select></label>
          <div><p className="eyebrow">Timeline</p>{t.events.map((e, i) => <p key={i} className="note"><b>{e.label}</b> • {formatDateTime(e.at)} — {e.note}</p>)}</div>
          <div><p className="eyebrow">Messages</p>{t.messages.length === 0 && <p className="note">No messages yet.</p>}{t.messages.map((m, i) => <p key={i} className="note"><b>{m.author}</b> ({m.role.toLowerCase()}): {m.body}</p>)}
            <textarea className="reject-note" aria-label="Comment" placeholder="Write an update the student will see" value={comment} onChange={(e) => setComment(e.target.value)} />
            <Button size="sm" variant="outline" disabled={busy || !comment.trim()} onClick={() => run(() => repositories.staff.addTicketComment(id, comment))}>Post comment</Button></div>
          <div><p className="eyebrow">Update status</p><textarea className="reject-note" aria-label="Resolution note" placeholder="Resolution note (required to resolve)" value={note} onChange={(e) => setNote(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>{t.status === 'OPEN' && move('IN_PROGRESS', 'Start work')}{t.status === 'IN_PROGRESS' && move('OPEN', 'Move back to open')}{t.status !== 'RESOLVED' && move('RESOLVED', 'Resolve')}{t.status === 'RESOLVED' && move('IN_PROGRESS', 'Reopen')}</div></div>
          {err && <p className="result result--err" role="alert">{err}</p>}
        </>
      )}
    </Modal>
  );
};
export default StaffFacilityPage;
