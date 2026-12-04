import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SeatLegend, SeatMatrix } from '../../components/shared/SeatMatrix';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SelectField } from '../../components/ui/SelectField';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import type { SeatMap } from '../../data/contracts/seating';
import './staff.css';

const Body: React.FC<{ map: SeatMap; students: { id: string; label: string }[]; students2: Record<string, string>; refresh: () => void }> = ({ map, students, students2, refresh }) => {
  const [sel, setSel] = useState<string | null>(null);
  const [who, setWho] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const seat = map.rows.flatMap((r) => r.cells).find((c) => c.kind === 'seat' && c.code === sel);
  const act = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); setWho(''); refresh(); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } };
  const status = seat && seat.kind === 'seat' ? seat.status : undefined;
  return (<>
    <Card padding="lg"><div className="row row--between" style={{ marginBottom: 'var(--space-4)' }}><div><h3 style={{ fontSize: 'var(--font-size-lg)' }}>{map.hallName}</h3><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>{map.floor} • {map.totals.capacity} seats</p></div></div>
      <SeatMatrix map={map} selected={sel} selectable="all" onSelect={(c) => { setSel(sel === c ? null : c); setError(''); setWho(''); }} /><SeatLegend totals={map.totals} /></Card>
    {sel && status && (
      <Card padding="lg" className="seat-detail">
        <div className="row row--between"><h3 style={{ fontSize: 'var(--font-size-lg)' }}>Seat {sel}</h3><StatusBadge variant={status === 'available' ? 'success' : status === 'occupied' ? 'neutral' : 'warning'} label={status} /></div>
        {status === 'occupied' && <><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>Allocated to {students2[sel] ?? 'a student'}.</p><Button variant="outline" loading={busy} onClick={() => void act(() => repositories.staff.releaseSeat(sel))}>Release seat</Button></>}
        {status === 'available' && <>
          <SelectField label="Allocate to student" placeholder={students.length ? 'Select a student without a seat' : 'Every student already has a seat'} value={who} onChange={(e) => setWho(e.target.value)} options={students.map((s) => ({ value: s.id, label: s.label }))} />
          <div className="duo"><Button disabled={!who} loading={busy} onClick={() => void act(() => repositories.staff.assignSeat(sel, who))}>Allocate</Button><Button variant="muted" loading={busy} onClick={() => void act(() => repositories.staff.setSeatMaintenance(sel, true))}>Mark maintenance</Button></div></>}
        {status === 'maintenance' && <Button loading={busy} onClick={() => void act(() => repositories.staff.setSeatMaintenance(sel, false))}>Mark as available</Button>}
        {status === 'reserved' && <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>Reserved seats are held by the branch and cannot be changed here.</p>}
        {error && <div className="result result--err" role="alert">{error}</div>}
      </Card>)}
    {!sel && <p className="footnote">Tap a seat to see details and allocate or release it.</p>}
  </>);
};

export const StaffSeatsPage: React.FC = () => {
  const navigate = useNavigate();
  const data = useAsync(async () => {
    const [map, unseated, all] = await Promise.all([repositories.staff.getSeatMap(), repositories.staff.listUnseatedStudents(), repositories.staff.listStudents()]);
    return { map, unseated, owners: Object.fromEntries(all.filter((s) => s.seatCode).map((s) => [s.seatCode!, `${s.fullName} (${s.code})`])) };
  });
  return (<div className="stack"><AppBar title="Seats" backTo="/staff/dashboard" onProfile={() => navigate('/staff/settings')} />
    <AsyncBoundary state={data}>{(d) => <Body map={d.map} students={d.unseated.map((s) => ({ id: s.id, label: `${s.fullName} • ${s.code}` }))} students2={d.owners} refresh={data.reload} />}</AsyncBoundary></div>);
};
export default StaffSeatsPage;
