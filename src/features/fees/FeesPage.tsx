import React, { useState } from 'react';
import { Banknote, Building2, Calendar, Info, Landmark, Lock, Wallet, Zap, CreditCard, Settings2, Building } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapFeeStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { formatDate } from '../../utils/date';
import { formatRupees } from '../../utils/currency';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import type { DeskPayment } from '../../data/contracts/staff';
import { formatDateTime } from '../../utils/date';
import './fees.css';

const METHODS = ['UPI', 'Card'];

export const FeesPage: React.FC = () => {
  const state = useAsync(() => repositories.fees.getAccount());
  const [method, setMethod] = useState('UPI');
  const [msg, setMsg] = useState('');
  const [target, setTarget] = useState<{ id: string; amount: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<DeskPayment | null>(null);
  const confirmPay = async () => {
    if (!target) return;
    setBusy(true); setMsg('');
    try { setReceipt(await repositories.fees.payDue(target.id, method === 'Card' ? 'CARD' : 'UPI')); setTarget(null); state.reload(); }
    catch (e) { setTarget(null); setMsg(e instanceof Error ? e.message : 'Payment failed.'); }
    finally { setBusy(false); }
  };
  return (
    <div className="stack">
      <AppBar title="Fees" actions={<></>} />
      <AsyncBoundary state={state}>
        {(f) => (
          <>
            <Card padding="lg">
              <div className="fee-hero__top"><span className="eyebrow">Outstanding Balance</span><StatusBadge {...mapFeeStatus('PENDING')} /></div>
              <p className="fee-hero__amt">{formatRupees(f.outstanding)}<small>.00</small></p>
              <div className="fee-meta"><span><Calendar size={14} />Due: {formatDate(f.dueDate)}</span><span><Building2 size={14} />{f.location}</span></div>
              <Button fullWidth size="lg" leadingIcon={<Wallet size={16} />} disabled={!f.upcoming.length} onClick={() => setTarget({ id: f.upcoming[0].id, amount: f.upcoming[0].amount })}>Pay Now (demo) • {formatRupees(f.upcoming[0]?.amount ?? 0)}</Button>
              <p className="fee-secure"><Lock size={12} />Demo payment — simulated, no real money moves</p>
              {msg && <div className="note" style={{ marginTop: 12 }} role="status"><Info size={14} />{msg}</div>}
            </Card>
            <div className="duo">
              <Card padding="md" className="fee-mini"><h4>Paid This Month <i className="dot dot--present" /></h4><b>{formatRupees(f.paidThisMonth)}</b><small style={{ color: 'var(--color-status-success-text)' }}>Settled {formatDate(f.paidOn, false)}</small></Card>
              <Card padding="md" className="fee-mini"><h4>Pending Dues <i className="dot dot--late" /></h4><b>{formatRupees(f.pendingDues)}</b><small style={{ color: 'var(--color-status-warning-text)' }}>{f.overdueCycles} Cycle Overdue</small></Card>
            </div>
            <Card padding="md" className="fee-last">
              <span className="tile tile--round"><Settings2 size={16} /></span>
              <div><small>Last payment recorded</small><b>{formatRupees(f.paidThisMonth)}</b> <small style={{ display: 'inline' }}>• {formatDate(f.paidOn)}</small></div>
              <span className="chip" style={{ marginLeft: 'auto' }}>{f.lastPaymentRef}</span>
            </Card>

            <section>
              <SectionHeader title={`Upcoming Dues`} actionLabel="SCHEDULED" />
              {f.upcoming.map((d) => (
                <Card key={d.id} padding="lg">
                  <div className="due-row">
                    <div><h4>{d.title}</h4><p>{d.subtitle}</p></div>
                    <div className="amt">{formatRupees(d.amount)}<StatusBadge variant="warning" label="• Unpaid" /></div>
                  </div>
                  <div className="note" style={{ margin: 'var(--space-4) 0 0' }}><Info size={14} />{d.note}</div>
                  <div className="cycle"><span>Billing Cycle: {formatDate(d.cycleStart, false)} – {formatDate(d.cycleEnd, false)}</span><span>Due: {formatDate(d.dueDate)}</span></div>
                  <div className="pay-actions">
                    <Button leadingIcon={<CreditCard size={14} />} onClick={() => setTarget({ id: d.id, amount: d.amount })}>Pay {formatRupees(d.amount)} (demo)</Button>
                  </div>
                </Card>
              ))}
            </section>

            <section>
              <SectionHeader title="Recent Payments" actionLabel="Fiscal Year 2026-27" />
              <Card padding="md">
                {f.payments.map((p, i) => (
                  <div key={p.id} className="pay-item" style={i ? { borderTop: '1px solid var(--color-border)', paddingTop: 16, marginTop: 16 } : undefined}>
                    <span className="tile tile--round">{p.kind === 'bank' ? <Landmark size={16} /> : <Banknote size={16} />}</span>
                    <div><h4>{p.title}</h4><small>{formatDate(p.paidOn)} • {p.method}</small></div>
                    <div style={{ textAlign: 'right' }}><b>{formatRupees(p.amount)}</b><br /><StatusBadge variant="success" label="• Paid" /></div>
                    <div className="receipt"><span>Receipt Ref</span><b>#{p.receiptRef}</b></div>
                  </div>
                ))}
              </Card>
            </section>

            <Card padding="lg">
              <div className="row row--between"><h3 style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Zap size={16} />Quick Settlement</h3><b style={{ fontSize: 'var(--font-size-lg)' }}>{formatRupees(f.outstanding)}</b></div>
              <div className="chips" style={{ margin: 'var(--space-3) 0 var(--space-4)' }} role="radiogroup">
                {METHODS.map((m) => <button key={m} role="radio" aria-checked={m === method} className={`chip ${m === method ? 'chip--on' : ''}`} style={{ border: 'none', cursor: 'pointer' }} onClick={() => setMethod(m)}>{m}</button>)}
              </div>
              <Button fullWidth size="lg" leadingIcon={<Building size={16} />} disabled={!f.upcoming.length} onClick={() => setTarget({ id: f.upcoming[0].id, amount: f.upcoming[0].amount })}>Proceed to Pay (demo)</Button>
            </Card>
            <ConfirmDialog open={!!target} title="Confirm demo payment" message={<>Pay <b>{formatRupees(target?.amount ?? 0)}</b> via {method}? This is a <b>simulated</b> payment: it updates demo records only and no real money moves.</>} confirmLabel="Pay (demo)" busy={busy} onConfirm={confirmPay} onCancel={() => setTarget(null)} />
            <Modal open={!!receipt} title="Payment successful (demo)" onClose={() => setReceipt(null)} footer={<Button onClick={() => setReceipt(null)}>Done</Button>}>{receipt && <><p><b>Receipt #{receipt.receiptNo}</b></p><p>{receipt.title} • {formatRupees(receipt.amount)} • {receipt.method}</p><p className="note">{formatDateTime(receipt.paidAt)} — simulated transaction, not a real settlement.</p></>}</Modal>
            <p className="note" style={{ background: 'transparent', padding: 0 }}><Info size={14} style={{ flexShrink: 0 }} />Fees are collected and receipted at the library desk or via branch administrator records. Online transactions are managed directly by center staff.</p>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};
export default FeesPage;
