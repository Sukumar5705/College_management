import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, QrCode, XCircle } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { EmptyState } from '../../components/shared/EmptyState';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { StatStrip } from '../../components/shared/StatStrip';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FormField } from '../../components/ui/FormField';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatTime } from '../../utils/date';
import './staff.css';

type Outcome = { ok: true; text: string; name: string } | { ok: false; text: string };

export const CheckInPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const log = useAsync(() => repositories.staff.listCheckIns());
  const students = useAsync(() => repositories.staff.listStudents());
  const [code, setCode] = useState(params.get('code') ?? '');
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const run = async (value: string) => {
    setBusy(true); setOutcome(null);
    try { const r = await repositories.staff.checkIn(value); setOutcome({ ok: true, name: r.record.studentName, text: r.action === 'IN' ? 'Checked in' : 'Checked out' }); setCode(''); log.reload(); }
    catch (e) { setOutcome({ ok: false, text: (e as Error).message }); } finally { setBusy(false); }
  };
  const inside = (log.data ?? []).filter((c) => !c.checkOut).length;
  const quick = (students.data ?? []).filter((s) => s.seatCode).slice(0, 4);
  return (
    <div className="stack">
      <AppBar title="Check-in" backTo="/staff/dashboard" onProfile={() => navigate('/staff/settings')} />
      <Card padding="lg" className="scan-box">
        <div className="scan-frame"><QrCode size={48} /></div>
        <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>Camera scanning is not connected yet. Enter or paste the student code, phone number or seat to simulate a scan. Scanning twice checks the student out.</p>
        <form className="scan-row" onSubmit={(e) => { e.preventDefault(); void run(code); }}>
          <FormField label="Student code / phone / seat" value={code} onChange={(e) => setCode(e.target.value)} placeholder="STU-1001" />
          <Button type="submit" loading={busy} style={{ alignSelf: 'flex-end' }}>Scan</Button>
        </form>
        <div className="chips-row">{quick.map((s) => <button key={s.id} type="button" className="chip-btn" onClick={() => void run(s.code)}>{s.fullName.split(' ')[0]} • {s.code}</button>)}</div>
      </Card>
      {outcome && <div className={`result ${outcome.ok ? 'result--ok' : 'result--err'}`} role="status">{outcome.ok ? <CheckCircle2 size={22} /> : <XCircle size={22} />}<div>{outcome.ok ? <><b>{outcome.name}</b>{outcome.text}</> : outcome.text}</div></div>}
      <StatStrip items={[{ label: 'Inside now', value: String(inside), active: true }, { label: 'Today’s entries', value: String(log.data?.length ?? 0) }]} />
      <section><SectionHeader title="Today's log" />
        <AsyncBoundary state={log}>{(list) => list.length === 0 ? <Card><EmptyState title="No check-ins yet" /></Card> : (
          <Card padding="md">{list.map((c) => (
            <div key={c.id} className="srow srow--static"><div><b>{c.studentName}</b><small>{c.seatCode ? `Seat ${c.seatCode} • ` : ''}In {formatTime(c.checkIn)}{c.checkOut ? ` • Out ${formatTime(c.checkOut)}` : ''}</small></div><StatusBadge variant={c.checkOut ? 'neutral' : 'success'} label={c.checkOut ? 'Out' : 'Inside'} /></div>))}</Card>)}</AsyncBoundary></section>
    </div>
  );
};
export default CheckInPage;
