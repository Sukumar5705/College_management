import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, CreditCard, Smartphone } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { BottomSheet } from '../../components/shared/BottomSheet';
import { EmptyState } from '../../components/shared/EmptyState';
import { FilterBar } from '../../components/shared/FilterBar';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapFeeStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import type { DeskDue, DeskPayment, PaymentMethod } from '../../data/contracts/staff';
import { formatRupees } from '../../utils/currency';
import { formatDate, formatDateTime } from '../../utils/date';
import './staff.css';

const METHODS: { id: PaymentMethod; label: string; icon: React.ReactNode }[] = [
  { id: 'CASH', label: 'Cash', icon: <Banknote size={16} /> }, { id: 'UPI', label: 'UPI', icon: <Smartphone size={16} /> }, { id: 'CARD', label: 'Card', icon: <CreditCard size={16} /> },
];

const Receipt: React.FC<{ p: DeskPayment }> = ({ p }) => (
  <div className="receipt-box">
    <div className="kv"><span>Receipt</span><b>#{p.receiptNo}</b></div><div className="kv"><span>Student</span><b>{p.studentName}</b></div><div className="kv"><span>For</span><b>{p.title}</b></div>
    <div className="kv"><span>Method</span><b>{p.method}</b></div><div className="kv"><span>Recorded</span><b>{formatDateTime(p.paidAt)}</b></div>
    <div className="kv"><span>Amount</span><b>{formatRupees(p.amount)}</b></div>
    <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-xs)' }}>Demo payment: recorded by staff in mock data. No real money moved and no payment gateway is connected.</p>
  </div>
);

export const FeeCollectionPage: React.FC = () => {
  const navigate = useNavigate();
  const dues = useAsync(() => repositories.staff.listDues());
  const pays = useAsync(() => repositories.staff.listPayments());
  const [filter, setFilter] = useState('open');
  const [target, setTarget] = useState<DeskDue | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('CASH');
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<DeskPayment | null>(null);
  const [viewing, setViewing] = useState<DeskPayment | null>(null);

  const totals = useMemo(() => {
    const d = dues.data ?? [], p = pays.data ?? [];
    return { pending: d.filter((x) => x.status !== 'PAID').reduce((a, x) => a + x.balance, 0), overdue: d.filter((x) => x.status === 'OVERDUE').length, collected: p.reduce((a, x) => a + x.amount, 0) };
  }, [dues.data, pays.data]);
  const close = () => { setAmount(''); setTarget(null); setReceipt(null); setViewing(null); setError(''); setNote(''); setMethod('CASH'); };
  const record = async () => {
    if (!target) return;
    setBusy(true); setError('');
    try { setReceipt(await repositories.staff.collectPayment({ dueId: target.id, method, note, amount: amount ? Number(amount) : undefined })); dues.reload(); pays.reload(); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  const shown = (dues.data ?? []).filter((d) => (filter === 'open' ? d.status !== 'PAID' : filter === 'overdue' ? d.status === 'OVERDUE' : true));

  return (
    <div className="stack">
      <AppBar title="Collect Fees" backTo="/staff/dashboard" onProfile={() => navigate('/staff/settings')} />
      <Card padding="md" className="sum3">
        <div><small>Pending</small><b>{formatRupees(totals.pending)}</b></div><div><small>Overdue</small><b style={{ color: 'var(--color-status-danger-text)' }}>{totals.overdue}</b></div><div><small>Collected today</small><b>{formatRupees(totals.collected)}</b></div>
      </Card>
      <FilterBar activeValue={filter} onChange={setFilter} options={[{ value: 'open', label: 'Unpaid' }, { value: 'overdue', label: 'Overdue' }, { value: 'all', label: 'All invoices' }]} />
      <AsyncBoundary state={dues}>
        {() => shown.length === 0 ? <Card><EmptyState title="No invoices here" description="Everything in this view is settled." /></Card> : (
          <Card padding="md">{shown.map((d) => (
            <div key={d.id} className="srow srow--static"><div><b>{d.studentName}</b><small>{d.title} • Due {formatDate(d.dueDate, false)}{d.seatCode ? ` • Seat ${d.seatCode}` : ''}</small></div>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}><b>{formatRupees(d.balance)}</b>{d.paidAmount > 0 && d.status !== 'PAID' && <small>of {formatRupees(d.amount)}</small>}
                {d.status === 'PAID' ? <StatusBadge {...mapFeeStatus('PAID')} /> : <Button size="sm" onClick={() => { setTarget(d); setAmount(String(d.balance)); }}>Collect</Button>}</div></div>))}</Card>)}
      </AsyncBoundary>
      <section><SectionHeader title="Recorded today" />
        <AsyncBoundary state={pays}>{(list) => list.length === 0 ? <Card><EmptyState title="No payments yet" /></Card> : (
          <Card padding="md">{list.map((p) => (
            <button key={p.id} className="srow" onClick={() => setViewing(p)}><div><b>{p.studentName}</b><small>#{p.receiptNo} • {p.method}</small></div><b>{formatRupees(p.amount)}</b></button>))}</Card>)}</AsyncBoundary></section>

      <BottomSheet open={!!target || !!viewing} title={receipt ? 'Payment recorded' : viewing ? 'Receipt' : 'Record payment'} onClose={close}>
        {viewing && <><Receipt p={viewing} /><Button variant="secondary" onClick={close}>Close</Button></>}
        {target && receipt && <><div className="success-hero" style={{ padding: 0 }}><span className="tile tile--round"><CheckCircle2 size={28} /></span></div><Receipt p={receipt} /><Button onClick={close}>Done</Button></>}
        {target && !receipt && <>
          <div className="receipt-box"><div className="kv"><span>Student</span><b>{target.studentName}</b></div><div className="kv"><span>Invoice</span><b>{target.title}</b></div><div className="kv"><span>Amount to collect</span><b>{formatRupees(target.balance)}</b></div></div>
          <div><p className="eyebrow" style={{ marginBottom: 8 }}>Payment method</p><div className="method-grid" role="radiogroup">{METHODS.map((m) => <Button key={m.id} role="radio" aria-checked={method === m.id} variant={method === m.id ? 'primary' : 'muted'} leadingIcon={m.icon} onClick={() => setMethod(m.id)}>{m.label}</Button>)}</div></div>
          <label className="eyebrow" htmlFor="collect-amount">Amount received (partial payments allowed)</label>
          <input id="collect-amount" className="input-row" type="number" min={1} max={target.balance} value={amount} onChange={(e) => setAmount(e.target.value)} style={{ padding: 10 }} />
          <textarea className="reject-note" style={{ marginTop: 0 }} aria-label="Note" placeholder="Optional note (e.g. UPI ref)" value={note} onChange={(e) => setNote(e.target.value)} />
          {error && <div className="result result--err" role="alert">{error}</div>}
          <Button size="lg" loading={busy} onClick={record}>Record {formatRupees(Number(amount) || 0)} received (demo)</Button>
          <p className="footnote">Simulated transaction — it does not process a real payment.</p></>}
      </BottomSheet>
    </div>
  );
};
export default FeeCollectionPage;
