import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '../../components/shared/DataTable';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { FilterBar } from '../../components/shared/FilterBar';
import { PageHeader } from '../../components/shared/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapFeeStatus, mapMembershipStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatRupees } from '../../utils/currency';
import { downloadCsv } from '../../utils/csv';
import { formatDate, formatDateTime } from '../../utils/date';
import { DemoNote, Kpi, OwnerFilters } from './ownerShared';
import { useOwnerFilters } from '../../hooks/useOwnerFilters';
import './owner.css';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export const OwnerFinancePage: React.FC = () => {
  const f = useOwnerFilters();
  const [tab, setTab] = useState('payments');
  const state = useAsync(() => repositories.admin.finance({ branchId: f.branchId, period: f.period }), [f.branchId, f.period]);
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Fees and finance" subtitle="Invoiced, collected and outstanding amounts"
        actions={<Button size="sm" variant="outline" disabled={!state.data} onClick={() => state.data && downloadCsv('payments-demo.csv', [['Receipt', 'Student', 'Branch', 'Title', 'Method', 'Amount (INR)', 'Paid at', 'Demo/simulated'], ...state.data.payments.map((p) => [p.receiptNo, p.studentName, p.branchName, p.title, p.method, p.amount, p.paidAt, 'yes'])])}>Export payments (CSV)</Button>} />
      <OwnerFilters f={f} />
      <AsyncBoundary state={state}>
        {(r) => (
          <>
            <div className="kpis"><Kpi label="Collected (period)" value={formatRupees(r.collected)} hint={`${r.paymentCount} confirmed demo payments`} /><Kpi label="Outstanding (all open invoices)" value={formatRupees(r.outstanding)} /><Kpi label="Invoiced (open + paid invoices)" value={formatRupees(r.invoiced)} /></div>
            <Card padding="lg"><h3>By branch</h3>{r.byBranch.map((b) => <div key={b.branchId} className="own-bar-row"><span>{b.name}</span><span /><span>{formatRupees(b.collected)}</span><small style={{ gridColumn: '1 / -1' }}>Outstanding {formatRupees(b.outstanding)}</small></div>)}</Card>
            <FilterBar options={[{ value: 'payments', label: 'Payments' }, { value: 'dues', label: 'Invoices' }]} activeValue={tab} onChange={setTab} />
            {tab === 'payments' ? <DataTable caption="Payments" rows={r.payments} rowKey={(p) => p.id} columns={[
              { key: 'r', header: 'Receipt', render: (p) => p.receiptNo }, { key: 's', header: 'Student', sortValue: (p) => p.studentName, render: (p) => p.studentName }, { key: 'b', header: 'Branch', render: (p) => p.branchName },
              { key: 'm', header: 'Method', render: (p) => p.method }, { key: 'd', header: 'Paid at', sortValue: (p) => p.paidAt, render: (p) => formatDateTime(p.paidAt) }, { key: 'a', header: 'Amount', align: 'right', sortValue: (p) => p.amount, render: (p) => formatRupees(p.amount) }]} />
              : <DataTable caption="Invoices" rows={r.dues} rowKey={(d) => d.id} columns={[
                { key: 's', header: 'Student', sortValue: (d) => d.studentName, render: (d) => d.studentName }, { key: 'b', header: 'Branch', render: (d) => d.branchName }, { key: 't', header: 'Invoice', render: (d) => d.title }, { key: 'd', header: 'Due', sortValue: (d) => d.dueDate, render: (d) => formatDate(d.dueDate) },
                { key: 'st', header: 'Status', render: (d) => <StatusBadge {...mapFeeStatus(d.status)} /> }, { key: 'p', header: 'Paid', align: 'right', render: (d) => formatRupees(d.paidAmount) }, { key: 'a', header: 'Balance', align: 'right', sortValue: (d) => d.balance, render: (d) => formatRupees(d.balance) }]} />}
            <DemoNote>Collected = sum of confirmed payment transactions in the period (partial payments counted once each). Outstanding = sum of unpaid invoice balances. All payments here are simulated.</DemoNote>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};

export const OwnerMembershipsPage: React.FC = () => {
  const f = useOwnerFilters();
  const navigate = useNavigate();
  const [tab, setTab] = useState('expiring');
  const state = useAsync(() => repositories.admin.renewals(f.branchId), [f.branchId]);
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Memberships and renewals" subtitle="Status is derived from each membership's end date: expired if before today, expiring within 7 days." />
      <OwnerFilters f={f} period={false} />
      <AsyncBoundary state={state}>
        {(r) => {
          const rows = tab === 'active' ? r.active : tab === 'expired' ? r.expired : tab === 'expiring' ? r.expiring : [];
          return (
            <>
              <div className="kpis"><Kpi label="Active" value={r.active.length} /><Kpi label="Expiring ≤ 7 days" value={r.expiring.length} /><Kpi label="Expired" value={r.expired.length} /></div>
              <FilterBar options={[{ value: 'expiring', label: 'Expiring' }, { value: 'active', label: 'Active' }, { value: 'expired', label: 'Expired' }, { value: 'history', label: 'Renewal history' }]} activeValue={tab} onChange={setTab} />
              {tab === 'history' ? <DataTable caption="Membership history" rows={r.history} rowKey={(h) => h.id} columns={[{ key: 's', header: 'Student', sortValue: (h) => h.studentName, render: (h) => h.studentName }, { key: 'b', header: 'Branch', render: (h) => h.branchName }, { key: 'p', header: 'Plan', render: (h) => h.planName }, { key: 'd', header: 'Period', sortValue: (h) => h.startDate, render: (h) => `${formatDate(h.startDate)} – ${formatDate(h.endDate)}` }]} />
                : <DataTable caption="Memberships" rows={rows} rowKey={(s) => s.id} onRowClick={(s) => navigate(`/owner/students/${s.id}`)} columns={[{ key: 's', header: 'Student', sortValue: (s) => s.fullName, render: (s) => s.fullName }, { key: 'b', header: 'Branch', render: (s) => s.branchName }, { key: 'p', header: 'Plan', render: (s) => s.plan },
                  { key: 'e', header: 'Ends', sortValue: (s) => s.validTill, render: (s) => formatDate(s.validTill) }, { key: 'st', header: 'Status', render: (s) => <StatusBadge {...mapMembershipStatus(s.status)} /> }, { key: 'o', header: 'Outstanding', align: 'right', render: (s) => formatRupees(s.outstanding) }]} />}
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};

export const OwnerPlansPage: React.FC = () => {
  const state = useAsync(() => repositories.admin.listPlans());
  const blank = { id: null as string | null, name: '', price: 1800, durationDays: 30, seatType: 'Standard', features: '' };
  const [form, setForm] = useState(blank), [open, setOpen] = useState(false), [err, setErr] = useState('');
  const save = async () => { setErr(''); try { await repositories.admin.savePlan(form.id, { name: form.name, price: form.price, durationDays: form.durationDays, seatType: form.seatType, features: form.features.split(',').map((x) => x.trim()).filter(Boolean) }); setOpen(false); state.reload(); } catch (e) { setErr(msg(e)); } };
  const flip = async (id: string, active: boolean) => { const p = state.data?.find((x) => x.id === id); if (!p) return; await repositories.admin.savePlan(id, { name: p.name, price: p.price, durationDays: p.durationDays, seatType: p.seatType, features: p.features, active: !active }); state.reload(); };
  return (
    <div className="stack stack--wide own own-page">
      <PageHeader className="page-header--flush" title="Membership plans" subtitle="Pricing, duration and availability" actions={<Button size="sm" onClick={() => { setForm(blank); setErr(''); setOpen(true); }}>New plan</Button>} />
      <AsyncBoundary state={state}>
        {(rows) => <DataTable caption="Membership plans" rows={rows} rowKey={(p) => p.id} columns={[
          { key: 'n', header: 'Plan', sortValue: (p) => p.name, render: (p) => <><b>{p.name}</b><br /><small>{p.features.join(' • ')}</small></> }, { key: 'p', header: 'Price', align: 'right', sortValue: (p) => p.price, render: (p) => formatRupees(p.price) },
          { key: 'd', header: 'Duration', render: (p) => `${p.durationDays} days` }, { key: 't', header: 'Seat type', render: (p) => p.seatType }, { key: 'u', header: 'Subscribers', align: 'right', render: (p) => p.subscribers },
          { key: 's', header: 'Status', render: (p) => <StatusBadge variant={p.active ? 'success' : 'neutral'} label={p.active ? 'Active' : 'Inactive'} /> },
          { key: 'a', header: 'Actions', render: (p) => <div className="own-chips"><Button size="sm" variant="outline" onClick={() => { setForm({ id: p.id, name: p.name, price: p.price, durationDays: p.durationDays, seatType: p.seatType, features: p.features.join(', ') }); setErr(''); setOpen(true); }}>Edit</Button><Button size="sm" variant="outline" onClick={() => flip(p.id, p.active)}>{p.active ? 'Deactivate' : 'Activate'}</Button></div> }]} />}
      </AsyncBoundary>
      <Modal open={open} title={form.id ? 'Edit plan' : 'New plan'} onClose={() => setOpen(false)} footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Save plan</Button></>}>
        <div className="own-form">
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Price (INR)<input type="number" min={1} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></label>
          <label>Duration (days)<input type="number" min={1} value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })} /></label>
          <label>Seat type<input value={form.seatType} onChange={(e) => setForm({ ...form, seatType: e.target.value })} /></label>
          <label>Features (comma separated)<input value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} /></label>
          {err && <p className="err" role="alert">{err}</p>}
        </div>
      </Modal>
    </div>
  );
};
