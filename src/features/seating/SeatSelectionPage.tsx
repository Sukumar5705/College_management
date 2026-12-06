import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, ChevronDown, CircleCheck, Clock, Volume2, VolumeX, Accessibility } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SeatLegend, SeatMatrix } from '../../components/shared/SeatMatrix';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import './seating.css';

export const SeatSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const overview = useAsync(() => repositories.seating.getOverview());
  const map = useAsync(() => repositories.seating.getSeatMap({ flat: true }));
  const [shift, setShift] = useState('morning');
  const [selected, setSelected] = useState<string | null>(null);
  const [quiet, setQuiet] = useState(true);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async () => { if (!selected) return; setBusy(true); setErr(''); try { await repositories.seating.requestSeat(selected, `Requested via seat selection (${quiet ? 'quiet zone' : 'any zone'})`); setDone(true); } catch (e) { setErr(e instanceof Error ? e.message : 'Could not submit the request.'); } finally { setBusy(false); } };
  return (
    <div className="stack">
      <AppBar title="Seat Selection" />
      <AsyncBoundary state={overview}>
        {(o) => {
          const cur = o.shifts.find((s) => s.id === shift)!;
          return (
            <>
              <div className="alloc"><span className="tile tile--dark tile--round"><Accessibility size={18} /></span><div style={{ flex: 1, minWidth: 0 }}><small>ACTIVE ALLOCATION</small><b>Current Seat: {o.allocation.seatCode}</b></div><span className="alloc__chip">In Use</span></div>
              <Card padding="lg">
                <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                  <div><small className="u-text-secondary">Study Location</small><h3 style={{ fontSize: 'var(--font-size-lg)', maxWidth: 190 }}>Ground Floor • {o.allocation.hall}</h3></div>
                  <Button variant="muted" trailingIcon={<ChevronDown size={14} />}>All Halls</Button>
                </div>
                <div className="row row--between" style={{ margin: 'var(--space-4) 0 var(--space-2)', fontSize: 'var(--font-size-sm)' }}><span className="u-text-secondary">Select Shift & Time Slot</span><span className="u-text-secondary row" style={{ gap: 4 }}><Clock size={12} />Active: Morning</span></div>
                <div className="shift-grid" role="radiogroup">
                  {o.shifts.map((s) => (
                    <button key={s.id} role="radio" aria-checked={s.id === shift} className={`shift-opt ${s.id === shift ? 'shift-opt--on' : ''}`} onClick={() => setShift(s.id)}><b>{s.name}</b><span>{s.start} – {s.end}</span></button>))}
                </div>
                <Card variant="silver" padding="sm" className="row row--between" style={{ marginTop: 'var(--space-3)' }}>
                  <span className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>● Occupancy Slot:</span><b style={{ fontSize: 'var(--font-size-md)' }}>{cur.start} –<br />{cur.end}</b><span className="u-text-secondary" style={{ fontSize: 'var(--font-size-xs)' }}>Auto-<br />renewed</span>
                </Card>
              </Card>
              <Card padding="lg">
                <div className="row row--between" style={{ alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
                  <div><h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 600 }}>Seat Occupancy Matrix</h3><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)', maxWidth: 190 }}>Tap any available workstation to select</p></div>
                  <Button variant="muted" size="sm" aria-pressed={quiet} onClick={() => setQuiet(!quiet)} trailingIcon={quiet ? <VolumeX size={14} /> : <Volume2 size={14} />}>Quiet<br />Zone</Button>
                </div>
                <AsyncBoundary state={map}>{(m) => (<><SeatMatrix map={m} selected={selected} onSelect={(c) => setSelected(selected === c ? null : c)} /><SeatLegend totals={m.totals} /></>)}</AsyncBoundary>
              </Card>
              <Button size="lg" fullWidth leadingIcon={<CircleCheck size={16} />} disabled={!selected || done} loading={busy} onClick={submit}>Request seat{selected ? ` ${selected}` : ''}</Button>
              {err && <div className="note" role="alert">{err}</div>}
              {done && <div className="note" role="status">Seat {selected} requested. This is a request only: your allocation changes after desk staff approve it (see Requests).</div>}
              <Button variant="secondary" fullWidth leadingIcon={<ArrowLeftRight size={14} />} onClick={() => navigate('/requests/new')}>Request Seat Change from {o.allocation.seatCode}</Button>
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
export default SeatSelectionPage;
