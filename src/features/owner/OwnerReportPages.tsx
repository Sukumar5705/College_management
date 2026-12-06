import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { DataTable } from '../../components/shared/DataTable';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { PageHeader } from '../../components/shared/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { downloadCsv } from '../../utils/csv';
import { formatDate } from '../../utils/date';
import { DemoNote, Kpi, OwnerFilters } from './ownerShared';
import { useOwnerFilters } from '../../hooks/useOwnerFilters';
import './owner.css';

export const OwnerAttendancePage: React.FC = () => {
  const f = useOwnerFilters('7d');
  const state = useAsync(() => repositories.admin.attendance({ branchId: f.branchId, period: f.period }), [f.branchId, f.period]);
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Attendance reports" subtitle="Rate = days present (incl. late) ÷ eligible days this month. Eligible = days before today, plus today if checked in. Expired memberships are excluded." />
      <OwnerFilters f={f} period={false} />
      <AsyncBoundary state={state}>
        {(r) => {
          const max = Math.max(1, ...r.trend.map((t) => t.present));
          return (
            <>
              <div className="kpis"><Kpi label="Overall rate (this month)" value={`${r.ratePct}%`} /><Kpi label="Checked in today" value={r.presentToday} hint={`of ${r.eligibleStudents} eligible students`} /><Kpi label="Below 75%" value={r.lowAttendance.length} /></div>
              <div className="own-2col">
                <Card padding="lg"><h3>Last 7 days — students present</h3><div className="bars">{r.trend.map((t) => <div key={t.date} title={`${t.present} present`}><i style={{ height: `${(t.present / max) * 80}%`, minHeight: 2 }} />{formatDate(t.date, false).slice(0, 2)}</div>)}</div></Card>
                <Card padding="lg"><h3>By branch</h3>{r.byBranch.map((b) => <div key={b.branchId} className="own-bar-row"><span>{b.name}</span><ProgressBar variant="compact" value={b.ratePct} /><span>{b.ratePct}%</span></div>)}</Card>
              </div>
              <h3>Students below 75% attendance</h3>
              <DataTable caption="Low attendance" rows={r.lowAttendance} rowKey={(x) => x.id} empty={<p className="note">No students below 75%.</p>} columns={[{ key: 'n', header: 'Student', sortValue: (x) => x.name, render: (x) => x.name }, { key: 'b', header: 'Branch', render: (x) => x.branchName }, { key: 'r', header: 'Rate', align: 'right', sortValue: (x) => x.ratePct, render: (x) => `${x.ratePct}%` }]} />
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};

export const OwnerFacilityPage: React.FC = () => {
  const f = useOwnerFilters();
  const state = useAsync(() => repositories.admin.facility(f.branchId), [f.branchId]);
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Facility performance" subtitle="Computed from the same tickets students raise and staff handle" />
      <OwnerFilters f={f} period={false} />
      <AsyncBoundary state={state}>
        {(r) => (
          <>
            <div className="kpis"><Kpi label="Total tickets" value={r.total} /><Kpi label="Open" value={r.open} /><Kpi label="In progress" value={r.inProgress} /><Kpi label="Resolved" value={r.resolved} /><Kpi label="Avg. resolution" value={r.avgResolutionHours === null ? '—' : `${r.avgResolutionHours} h`} /></div>
            <div className="own-2col">
              <Card padding="lg"><h3>By category</h3>{r.byCategory.map((c) => <div key={c.category} className="own-bar-row"><span>{c.category}</span><ProgressBar variant="compact" value={(c.count / Math.max(1, r.total)) * 100} /><span>{c.count}</span></div>)}</Card>
              <Card padding="lg"><h3>By priority</h3>{r.byPriority.map((c) => <div key={c.priority} className="own-bar-row"><span>{c.priority}</span><ProgressBar variant="compact" value={(c.count / Math.max(1, r.total)) * 100} /><span>{c.count}</span></div>)}<h3 style={{ marginTop: 16 }}>By branch</h3>{r.byBranch.map((b) => <div key={b.branchId} className="own-bar-row"><span>{b.name}</span><span /><span>{b.open} open / {b.resolved} done</span></div>)}</Card>
            </div>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};

export const OwnerReportsPage: React.FC = () => {
  const f = useOwnerFilters();
  const [msg, setMsg] = useState('');
  const exp = async (kind: string) => {
    const b = f.branchId;
    if (kind === 'students') { const r = await repositories.admin.listStudents({ branchId: b }); downloadCsv('students-demo.csv', [['Code', 'Name', 'Branch', 'Plan', 'Seat', 'Status', 'Valid till', 'Attendance %', 'Outstanding'], ...r.map((s) => [s.code, s.fullName, s.branchName, s.plan, s.seatCode, s.status, s.validTill, s.attendanceRate, s.outstanding])]); }
    if (kind === 'finance') { const r = await repositories.admin.finance({ branchId: b, period: f.period }); downloadCsv('finance-demo.csv', [['Receipt', 'Student', 'Branch', 'Amount', 'Paid at'], ...r.payments.map((p) => [p.receiptNo, p.studentName, p.branchName, p.amount, p.paidAt])]); }
    if (kind === 'capacity') { const r = await repositories.admin.capacity(b); downloadCsv('capacity-demo.csv', [['Branch', 'Room', 'Capacity', 'Occupied', 'Available', 'Reserved', 'Maintenance'], ...r.rooms.map((x) => [x.branchName, x.room, x.capacity, x.occupied, x.available, x.reserved, x.maintenance])]); }
    if (kind === 'attendance') { const r = await repositories.admin.attendance({ branchId: b }); downloadCsv('attendance-demo.csv', [['Branch', 'Eligible days', 'Present days', 'Rate %'], ...r.byBranch.map((x) => [x.name, x.eligible, x.present, x.ratePct])]); }
    setMsg(`Exported ${kind}-demo.csv (demo export generated in your browser from mock data).`);
  };
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Reports and export" subtitle="CSV files generated from the current filtered records" />
      <OwnerFilters f={f} />
      {msg && <p className="toast" role="status">{msg}</p>}
      <div className="own-links">{[['students', 'Student directory', 'Name, plan, seat, status, dues'], ['finance', 'Payments', 'Simulated payments in the selected period'], ['capacity', 'Seat capacity', 'Room-wise occupancy'], ['attendance', 'Attendance by branch', 'Monthly rate per branch']].map(([k, t, d]) => (
        <button key={k} className="own-link-card" onClick={() => exp(k)}><span><b>{t}</b><small>{d}</small></span><span>CSV</span></button>))}</div>
      <DemoNote>These are demo exports from mock data, not production reports.</DemoNote>
    </div>
  );
};

const HUB: [string, string, string][] = [['/owner/branches', 'Branches', 'Capacity, rooms and staff'], ['/owner/staff', 'Staff', 'Roles and assignments'], ['/owner/plans', 'Membership plans', 'Pricing and availability'], ['/owner/memberships', 'Memberships and renewals', 'Active, expiring, expired'], ['/owner/attendance', 'Attendance reports', 'Rates and trends'], ['/owner/facility', 'Facility performance', 'Tickets by status and category'], ['/owner/reports', 'Reports and export', 'CSV demo exports']];
export const OwnerMorePage: React.FC = () => {
  const navigate = useNavigate();
  const settings = useAsync(() => repositories.admin.getSettings());
  const [form, setForm] = useState<{ orgName: string; supportEmail: string; dueReminderDays: number; sendReceipts: boolean } | null>(null);
  const [msg, setMsg] = useState(''), [err, setErr] = useState(''), [confirm, setConfirm] = useState(false);
  const v = form ?? settings.data;
  const save = async () => { if (!v) return; setErr(''); try { await repositories.admin.saveSettings(v); setMsg('Settings saved (demo data).'); setForm(null); settings.reload(); } catch (e) { setErr(e instanceof Error ? e.message : 'Could not save.'); } };
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="More" subtitle="Administration and settings" />
      <div className="own-links">{HUB.map(([to, t, d]) => <button key={to} className="own-link-card" onClick={() => navigate(to)}><span><b>{t}</b><small>{d}</small></span><ChevronRight size={16} /></button>)}</div>
      <Card padding="lg">
        <h3>Owner settings</h3>
        {v && <div className="own-form" style={{ marginTop: 12, maxWidth: 520 }}>
          <label>Organisation name<input value={v.orgName} onChange={(e) => setForm({ ...v, orgName: e.target.value })} /></label>
          <label>Support email<input type="email" value={v.supportEmail} onChange={(e) => setForm({ ...v, supportEmail: e.target.value })} /></label>
          <label>Send due reminders (days before due date)<input type="number" min={0} max={30} value={v.dueReminderDays} onChange={(e) => setForm({ ...v, dueReminderDays: Number(e.target.value) })} /></label>
          <label style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><input type="checkbox" checked={v.sendReceipts} onChange={(e) => setForm({ ...v, sendReceipts: e.target.checked })} />Email receipts to students (setting only; no emails are sent in the demo)</label>
          {err && <p className="err" role="alert">{err}</p>}{msg && <p className="toast" role="status">{msg}</p>}
          <div><Button onClick={save} disabled={!form}>Save settings</Button></div>
        </div>}
      </Card>
      <Card padding="lg"><h3>Demo data</h3><p className="note">All data is held in memory and resets on reload. You can also reset it now.</p><Button variant="outline" onClick={() => setConfirm(true)}>Reset demo data</Button></Card>
      <ConfirmDialog open={confirm} title="Reset demo data?" message="All changes made in this session (admissions, payments, requests…) will be discarded." confirmLabel="Reset" onCancel={() => setConfirm(false)} onConfirm={async () => { await repositories.admin.resetDemoData(); setConfirm(false); settings.reload(); setMsg('Demo data reset.'); }} />
    </div>
  );
};
