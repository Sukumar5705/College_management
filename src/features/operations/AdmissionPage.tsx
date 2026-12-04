import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FormField } from '../../components/ui/FormField';
import { SelectField } from '../../components/ui/SelectField';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import type { AdmissionInput, AdmissionOptions, StaffStudent } from '../../data/contracts/staff';
import { formatRupees } from '../../utils/currency';
import './staff.css';

const empty: AdmissionInput = { fullName: '', phone: '', email: '', planId: 'monthly', shift: 'Morning', seatCode: '' };
type Errors = Partial<Record<keyof AdmissionInput, string>>;
const validate = (v: AdmissionInput): Errors => ({
  ...(v.fullName.trim().length < 2 && { fullName: 'Enter the student’s full name' }),
  ...(!/^[6-9]\d{9}$/.test(v.phone) && { phone: 'Enter a valid 10-digit mobile number' }),
  ...(!/^\S+@\S+\.\S+$/.test(v.email) && { email: 'Enter a valid email address' }),
  ...(!v.seatCode && { seatCode: 'Choose an available seat' }),
});

const Form: React.FC<{ options: AdmissionOptions & { availableSeats: string[] } }> = ({ options }) => {
  const navigate = useNavigate();
  const [v, setV] = useState<AdmissionInput>(empty);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<StaffStudent | null>(null);
  const errors = validate(v);
  const set = (k: keyof AdmissionInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const plan = options.plans.find((p) => p.id === v.planId)!;
  const submit = async () => {
    setTouched(true); setError('');
    if (Object.keys(errors).length) return;
    setBusy(true);
    try { setDone(await repositories.staff.admit(v)); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  if (done) return (
    <Card padding="lg"><div className="success-hero"><span className="tile tile--round"><CheckCircle2 size={28} /></span><h2 className="h-title">Admission complete</h2>
      <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>{done.fullName} • {done.code} • Seat {done.seatCode}</p></div>
      <div className="note">A first-month invoice of {formatRupees(plan.price)} was created. Collect the fee at the desk to activate billing.</div>
      <div className="form-actions" style={{ marginTop: 'var(--space-4)' }}><Button size="lg" onClick={() => navigate('/staff/fees')}>Collect first fee</Button><Button variant="secondary" onClick={() => navigate(`/staff/students/${done.id}`)}>View student</Button><Button variant="muted" onClick={() => { setDone(null); setV(empty); setTouched(false); }}>Add another</Button></div></Card>
  );
  const e = (k: keyof AdmissionInput) => (touched ? errors[k] : undefined);
  return (<>
    <Card padding="lg" className="stack">
      <FormField label="Full Name *" value={v.fullName} onChange={set('fullName')} error={e('fullName')} />
      <FormField label="Mobile Number *" type="tel" inputMode="numeric" maxLength={10} value={v.phone} onChange={set('phone')} error={e('phone')} />
      <FormField label="Email *" type="email" value={v.email} onChange={set('email')} error={e('email')} />
      <div className="duo">
        <SelectField label="Plan" value={v.planId} onChange={set('planId')} options={options.plans.map((p) => ({ value: p.id, label: `${p.label} • ${formatRupees(p.price)}` }))} />
        <SelectField label="Shift" value={v.shift} onChange={set('shift')} options={options.shifts.map((s) => ({ value: s, label: s }))} />
      </div>
      <SelectField label="Seat *" placeholder="Select an available seat" value={v.seatCode} onChange={set('seatCode')} options={options.availableSeats.map((c) => ({ value: c, label: `Seat ${c}` }))} error={e('seatCode')} />
    </Card>
    {error && <div className="result result--err" role="alert">{error}</div>}
    <Button size="lg" fullWidth loading={busy} onClick={submit}>Admit Student</Button>
  </>);
};

export const AdmissionPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.staff.getAdmissionOptions());
  return (<div className="stack"><AppBar title="New Admission" backTo="/staff/students" onProfile={() => navigate('/staff/settings')} />
    <AsyncBoundary state={state}>{(o) => <Form options={o} />}</AsyncBoundary></div>);
};
export default AdmissionPage;
