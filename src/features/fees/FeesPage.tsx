import React, { useState } from 'react';
import { Banknote, Building2, Calendar, Info, Landmark, Lock, QrCode, ScrollText, Wallet, Zap, CreditCard, Settings2, Building } from 'lucide-react';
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
import './fees.css';

const METHODS = ['UPI', 'Debit / Credit Card', 'Net Banking', 'Desk Counter'];

export const FeesPage: React.FC = () => {
  const state = useAsync(() => repositories.fees.getAccount());
  const [method, setMethod] = useState('UPI');
  const [msg, setMsg] = useState('');
  const pay = () => setMsg(`Payment via ${method} is not connected yet. Please pay at the desk — staff will record your receipt.`);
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
              <Button fullWidth size="lg" leadingIcon={<Wallet size={16} />} onClick={pay}>Pay Now • {formatRupees(f.outstanding)}</Button>
              <p className="fee-secure"><Lock size={12} />Instant verification via UPI, Cards & Net Banking</p>
              {msg && <div className="note" style={{ marginTop: 12 }} role="status"><Info size={14} />{msg}</div>}
            </Card>
            <div className="duo">
              <Card padding="md" className="fee-mini"><h4>Paid This Month <i className="dot dot--present" /></h4><b>{formatRupees(f.paidThisMonth)}</b><small style={{ color: 'var(--color-status-success-text)' }}>Settled {formatDate(f.paidOn, false)}</small></Card>
              <Card padding="md" className="fee-mini"><h4>Pending Dues <i className="dot dot--late" /></h4><b>{formatRupees(f.pendingDues)}</b><small style={{ color: 'var(--color-status-warning-text)' }}>{f.overdueCycles} Cycle Overdue</small></Card>
            </div>
            <Card padding="md" className="fee-last">
              <span className="tile tile--round"><Settings2 size={16} /></span>
              <div><small>Last Payment Verified</small><b>{formatRupees(f.paidThisMonth)}</b> <small style={{ display: 'inline' }}>• {formatDate(f.paidOn)}</small></div>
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
                    <Button leadingIcon={<CreditCard size={14} />} onClick={pay}>Pay {formatRupees(d.amount)}</Button>
                    <Button variant="muted" leadingIcon={<QrCode size={14} />} onClick={pay}>QR Code</Button>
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
              <Button fullWidth size="lg" leadingIcon={<Building size={16} />} onClick={pay}>Proceed to Pay</Button>
            </Card>
            <Button variant="secondary" fullWidth leadingIcon={<ScrollText size={14} />}>View Full Ledger</Button>
            <p className="note" style={{ background: 'transparent', padding: 0 }}><Info size={14} style={{ flexShrink: 0 }} />Fees are collected and receipted at the library desk or via branch administrator records. Online transactions are managed directly by center staff.</p>
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};
export default FeesPage;
