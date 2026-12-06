import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { StaffRole } from '../../data/contracts/admin';
import { DataTable } from '../../components/shared/DataTable';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { EmptyState } from '../../components/shared/EmptyState';
import { PageHeader } from '../../components/shared/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapFeeStatus, mapMembershipStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatRupees } from '../../utils/currency';
import { formatDate, formatDateTime } from '../../utils/date';
import { DemoNote, Kpi, OwnerFilters } from './ownerShared';
import { useOwnerFilters } from '../../hooks/useOwnerFilters';
import './owner.css';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export const OwnerStudentsPage: React.FC = () => {
  const navigate = useNavigate();
  const f = useOwnerFilters();
  const [q, setQ] = useState(''), [status, setStatus] = useState('all');
  const state = useAsync(() => repositories.admin.listStudents({ branchId: f.branchId, status, q }), [f.branchId, status, q]);
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Students" subtitle="Oversight across branches" />
      <div className="own-chips">
        <OwnerFilters f={f} period={false} />
        <label className="own-filters"><label>Membership<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All</option><option value="ACTIVE">Active</option><option value="EXPIRING">Expiring</option><option value="EXPIRED">Expired</option></select></label></label>
        <input className="own-search" type="search" aria-label="Search students" placeholder="Search name, code or phone" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <AsyncBoundary state={state}>
        {(rows) => (
          <DataTable caption="Students" rows={rows} rowKey={(r) => r.id} onRowClick={(r) => navigate(`/owner/students/${r.id}`)} empty={<EmptyState title="No students match" description="Try a different branch, status or search." />}
            columns={[
              { key: 'name', header: 'Student', sortValue: (r) => r.fullName, render: (r) => <><b>{r.fullName}</b><br /><small>{r.code}</small></> },
              { key: 'branch', header: 'Branch', sortValue: (r) => r.branchName, render: (r) => r.branchName },
              { key: 'plan', header: 'Plan / Seat', render: (r) => `${r.plan} • ${r.seatCode ?? 'No seat'}` },
              { key: 'status', header: 'Membership', sortValue: (r) => r.status, render: (r) => <StatusBadge {...mapMembershipStatus(r.status)} /> },
              { key: 'till', header: 'Valid till', sortValue: (r) => r.validTill, render: (r) => formatDate(r.validTill) },
              { key: 'att', header: 'Attendance', align: 'right', sortValue: (r) => r.attendanceRate, render: (r) => `${r.attendanceRate}%` },
              { key: 'due', header: 'Outstanding', align: 'right', sortValue: (r) => r.outstanding, render: (r) => formatRupees(r.outstanding) },
            ]} />
        )}
      </AsyncBoundary>
    </div>
  );
};

export const OwnerStudentDetailPage: React.FC = () => {
  const { studentId = '' } = useParams();
  const navigate = useNavigate();
  const state = useAsync(() => repositories.admin.getStudent(studentId), [studentId]);
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Student details" subtitle="Read-only oversight view" actions={<Button variant="outline" size="sm" onClick={() => navigate('/owner/students')}>All students</Button>} />
      <AsyncBoundary state={state}>
        {({ student: s, dues, payments, activity, attendanceDays }) => (
          <>
            <Card padding="lg"><div className="row row--between"><div><h2 className="h-title">{s.fullName}</h2><small>{s.code} • {s.branchName} • {s.phone} • {s.email}</small></div><StatusBadge {...mapMembershipStatus(s.status)} /></div></Card>
            <div className="kpis"><Kpi label="Plan" value={s.plan} hint={`${s.shift} shift`} /><Kpi label="Seat" value={s.seatCode ?? '—'} /><Kpi label="Valid till" value={formatDate(s.validTill)} hint={`Since ${formatDate(s.cycleStart, false)}`} /><Kpi label="Attendance (month)" value={`${s.attendanceRate}%`} hint={`${attendanceDays} days present`} /><Kpi label="Outstanding" value={formatRupees(s.outstanding)} /></div>
            <div className="own-2col">
              <Card padding="lg"><h3>Invoices</h3>{dues.length === 0 ? <p className="note">No open invoices.</p> : dues.map((d) => <div key={d.id} className="due-card"><div><b>{d.title}</b><small>Due {formatDate(d.dueDate)} • paid {formatRupees(d.paidAmount)} of {formatRupees(d.amount)}</small></div><StatusBadge {...mapFeeStatus(d.status)} /></div>)}</Card>
              <Card padding="lg"><h3>Payments (demo)</h3>{payments.slice(0, 6).map((p) => <div key={p.id} className="due-card"><div><b>{p.title}</b><small>{p.receiptNo} • {formatDateTime(p.paidAt)} • {p.method}</small></div><b>{formatRupees(p.amount)}</b></div>)}</Card>
            </div>
            <Card padding="lg"><h3>Recent activity</h3>{activity.length === 0 ? <p className="note">No activity yet.</p> : activity.map((a) => <div key={a.id} className="due-card"><div><b>{a.subtitle}</b><small>{a.timeLabel}</small></div></div>)}</Card>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};

const ROLES: { value: StaffRole; label: string }[] = [{ value: 'DESK_OPERATOR', label: 'Desk operator' }, { value: 'MANAGER', label: 'Manager' }, { value: 'FACILITIES', label: 'Facilities' }];
export const OwnerStaffPage: React.FC = () => {
  const state = useAsync(() => repositories.admin.listStaff());
  const branches = useAsync(() => repositories.admin.listBranches());
  const [open, setOpen] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [toast, setToast] = useState('');
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', branchId: 'br-main', role: 'DESK_OPERATOR' as StaffRole });
  const create = async () => { setBusy(true); setErr(''); try { await repositories.admin.createStaff(form); setOpen(false); setToast('Staff member added.'); state.reload(); setForm({ ...form, fullName: '', phone: '', email: '' }); } catch (e) { setErr(msg(e)); } finally { setBusy(false); } };
  const toggle = async (id: string, active: boolean) => { try { await repositories.admin.updateStaff(id, { status: active ? 'INACTIVE' : 'ACTIVE' }); setToast('Staff status updated.'); state.reload(); } catch (e) { setToast(msg(e)); } };
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Staff" subtitle="Branch assignments and roles" actions={<Button size="sm" onClick={() => setOpen(true)}>Add staff</Button>} />
      {toast && <p className="toast" role="status">{toast}</p>}
      <AsyncBoundary state={state}>
        {(rows) => <DataTable caption="Staff" rows={rows} rowKey={(r) => r.id} columns={[
          { key: 'n', header: 'Name', sortValue: (r) => r.fullName, render: (r) => <><b>{r.fullName}</b><br /><small>{r.email}</small></> },
          { key: 'r', header: 'Role', render: (r) => ROLES.find((x) => x.value === r.role)?.label ?? r.role }, { key: 'b', header: 'Branch', sortValue: (r) => r.branchName, render: (r) => r.branchName },
          { key: 'p', header: 'Phone', render: (r) => r.phone }, { key: 's', header: 'Status', render: (r) => <StatusBadge variant={r.status === 'ACTIVE' ? 'success' : 'neutral'} label={r.status === 'ACTIVE' ? 'Active' : 'Inactive'} /> },
          { key: 'a', header: 'Action', render: (r) => <Button size="sm" variant="outline" onClick={() => toggle(r.id, r.status === 'ACTIVE')}>{r.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</Button> },
        ]} />}
      </AsyncBoundary>
      <Modal open={open} title="Add staff member" onClose={() => setOpen(false)} footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={create} loading={busy}>Add staff</Button></>}>
        <div className="own-form">
          <label>Full name<input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
          <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Branch<select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>{branches.data?.map((b) => <option key={b.branch.id} value={b.branch.id}>{b.branch.name}</option>)}</select></label>
          <label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}>{ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select></label>
          {err && <p className="err" role="alert">{err}</p>}
        </div>
      </Modal>
      <DemoNote>Demo only: staff records live in memory. Real permissions must be enforced by the backend.</DemoNote>
    </div>
  );
};
