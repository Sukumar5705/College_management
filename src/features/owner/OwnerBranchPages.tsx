import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DataTable } from '../../components/shared/DataTable';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { PageHeader } from '../../components/shared/PageHeader';
import { SeatLegend, SeatMatrix } from '../../components/shared/SeatMatrix';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatRupees } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import { DemoNote, Kpi, OwnerFilters } from './ownerShared';
import { useOwnerFilters } from '../../hooks/useOwnerFilters';
import './owner.css';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export const OwnerBranchesPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.admin.listBranches());
  const [open, setOpen] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', address: '', seatCount: 20 });
  const create = async () => { setBusy(true); setErr(''); try { await repositories.admin.createBranch(form); setOpen(false); setForm({ name: '', code: '', address: '', seatCount: 20 }); state.reload(); } catch (e) { setErr(msg(e)); } finally { setBusy(false); } };
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Branches" subtitle="Capacity, students and staff per branch" actions={<Button size="sm" onClick={() => setOpen(true)}>Add branch</Button>} />
      <AsyncBoundary state={state}>
        {(rows) => <DataTable caption="Branches" rows={rows} rowKey={(r) => r.branch.id} onRowClick={(r) => navigate(`/owner/branches/${r.branch.id}`)} columns={[
          { key: 'n', header: 'Branch', sortValue: (r) => r.branch.name, render: (r) => <><b>{r.branch.name}</b><br /><small>{r.branch.code} • {r.branch.address}</small></> },
          { key: 'c', header: 'Capacity', align: 'right', sortValue: (r) => r.capacity, render: (r) => r.capacity }, { key: 'o', header: 'Occupancy', sortValue: (r) => r.occupancyPct, render: (r) => `${r.occupied} (${r.occupancyPct}%)` },
          { key: 's', header: 'Active students', align: 'right', render: (r) => r.activeStudents }, { key: 'st', header: 'Staff', align: 'right', render: (r) => r.staffCount },
          { key: 'x', header: 'Status', render: (r) => <StatusBadge variant={r.branch.status === 'ACTIVE' ? 'success' : 'neutral'} label={r.branch.status === 'ACTIVE' ? 'Active' : 'Inactive'} /> },
        ]} />}
      </AsyncBoundary>
      <Modal open={open} title="Add branch" onClose={() => setOpen(false)} footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={create} loading={busy}>Create branch</Button></>}>
        <div className="own-form">
          <label>Branch name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Code (e.g. PUN-HD)<input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></label>
          <label>Address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
          <label>Number of seats<input type="number" min={0} max={200} value={form.seatCount} onChange={(e) => setForm({ ...form, seatCount: Number(e.target.value) })} /></label>
          {err && <p className="err" role="alert">{err}</p>}
        </div>
      </Modal>
      <DemoNote />
    </div>
  );
};

export const OwnerBranchDetailPage: React.FC = () => {
  const { branchId = '' } = useParams();
  const navigate = useNavigate();
  const state = useAsync(() => repositories.admin.getBranch(branchId), [branchId]);
  const [edit, setEdit] = useState(false), [confirm, setConfirm] = useState(false), [err, setErr] = useState(''), [form, setForm] = useState({ name: '', address: '' });
  const save = async () => { setErr(''); try { await repositories.admin.updateBranch(branchId, form); setEdit(false); state.reload(); } catch (e) { setErr(msg(e)); } };
  const flip = async (active: boolean) => { try { await repositories.admin.updateBranch(branchId, { status: active ? 'INACTIVE' : 'ACTIVE' }); setConfirm(false); setErr(''); state.reload(); } catch (e) { setConfirm(false); setErr(msg(e)); } };
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Branch details" actions={<Button variant="outline" size="sm" onClick={() => navigate('/owner/branches')}>All branches</Button>} />
      {err && <p className="err" role="alert">{err}</p>}
      <AsyncBoundary state={state}>
        {(b) => (
          <>
            <Card padding="lg"><div className="row row--between"><div><h2 className="h-title">{b.branch.name}</h2><small>{b.branch.code} • {b.branch.address} • opened {formatDate(b.branch.openedOn)}</small></div>
              <div className="own-chips"><StatusBadge variant={b.branch.status === 'ACTIVE' ? 'success' : 'neutral'} label={b.branch.status === 'ACTIVE' ? 'Active' : 'Inactive'} /><Button size="sm" variant="outline" onClick={() => { setForm({ name: b.branch.name, address: b.branch.address }); setEdit(true); }}>Edit</Button><Button size="sm" variant="outline" onClick={() => setConfirm(true)}>{b.branch.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</Button></div></div></Card>
            <div className="kpis"><Kpi label="Capacity" value={b.capacity} /><Kpi label="Occupied" value={b.occupied} hint={`${b.occupancyPct}% utilisation`} /><Kpi label="Students" value={b.students} hint={`${b.activeStudents} active`} /><Kpi label="Staff (active)" value={b.staffCount} /><Kpi label="Collected (30 days)" value={formatRupees(b.collected30d)} /><Kpi label="Outstanding" value={formatRupees(b.outstanding)} /></div>
            <div className="own-2col">
              <Card padding="lg"><h3>Rooms</h3>{b.rooms.map((r) => <div key={r.room} className="own-bar-row"><span>{r.room}</span><ProgressBar variant="compact" value={r.capacity ? (r.occupied / r.capacity) * 100 : 0} /><span>{r.occupied}/{r.capacity}</span></div>)}{b.rooms.length === 0 && <p className="note">No seats configured.</p>}</Card>
              <Card padding="lg"><h3>Staff</h3>{b.staff.map((s) => <div key={s.id} className="due-card"><b>{s.fullName}</b><small>{s.role.replace('_', ' ').toLowerCase()}</small></div>)}</Card>
            </div>
            <Card padding="lg"><h3>Recent activity</h3>{b.activity.length === 0 ? <p className="note">No activity.</p> : b.activity.map((a) => <div key={a.id} className="due-card"><div><b>{a.title}</b><small>{a.subtitle} • {a.timeLabel}</small></div></div>)}</Card>
            <Modal open={edit} title="Edit branch" onClose={() => setEdit(false)} footer={<><Button variant="secondary" onClick={() => setEdit(false)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
              <div className="own-form"><label>Branch name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label></div>
            </Modal>
            <ConfirmDialog open={confirm} title={b.branch.status === 'ACTIVE' ? 'Deactivate branch?' : 'Activate branch?'} message={b.branch.status === 'ACTIVE' ? 'A branch with active students cannot be deactivated.' : 'The branch will become active again.'} onConfirm={() => flip(b.branch.status === 'ACTIVE')} onCancel={() => setConfirm(false)} />
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};

export const OwnerSeatsPage: React.FC = () => {
  const f = useOwnerFilters();
  const cap = useAsync(() => repositories.admin.capacity(f.branchId), [f.branchId]);
  const [room, setRoom] = useState('');
  const mapBranch = f.branchId === 'all' ? 'br-main' : f.branchId;
  const map = useAsync(() => repositories.admin.seatMap(mapBranch, room || undefined), [mapBranch, room]);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Seats and capacity" subtitle="Reconciled with the seat records used by Staff and Students" />
      <OwnerFilters f={f} period={false} />
      <AsyncBoundary state={cap}>
        {(c) => (
          <>
            <div className="kpis"><Kpi label="Total capacity" value={c.total} /><Kpi label="Occupied" value={c.occupied} hint={`${c.utilisationPct}% utilisation`} /><Kpi label="Available" value={c.available} /><Kpi label="Reserved" value={c.reserved} /><Kpi label="Maintenance" value={c.maintenance} /></div>
            <Card padding="lg"><h3>Room-wise occupancy</h3>{c.rooms.map((r) => <div key={`${r.branchId}-${r.room}`} className="own-bar-row"><span>{r.branchName} • {r.room}</span><ProgressBar variant="compact" value={r.capacity ? (r.occupied / r.capacity) * 100 : 0} /><span>{r.occupied}/{r.capacity}</span></div>)}</Card>
            <Card padding="lg">
              <div className="row row--between"><h3>Seat map{f.branchId === 'all' ? ' (Main Branch — choose a branch to change)' : ''}</h3>
                <label className="own-filters"><label>Room<select value={room} onChange={(e) => { setRoom(e.target.value); setPicked(null); }}><option value="">All rooms</option>{c.rooms.filter((r) => r.branchId === mapBranch).map((r) => <option key={r.room} value={r.room}>{r.room}</option>)}</select></label></label></div>
              <AsyncBoundary state={map}>{(m) => <><SeatMatrix map={m} selected={picked} selectable="all" onSelect={(code) => setPicked(code === picked ? null : code)} /><SeatLegend totals={m.totals} />{picked && <p className="note" role="status">Seat {picked}: {m.rows.flatMap((r) => r.cells).find((x) => x.code === picked && x.kind === 'seat')?.kind === 'seat' ? (m.rows.flatMap((r) => r.cells).find((x) => x.code === picked) as { status: string }).status : ''}. Seat changes are made by desk staff.</p>}</>}</AsyncBoundary>
            </Card>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};
