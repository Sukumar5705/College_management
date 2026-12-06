import { useCurrentStudent } from '../../hooks/useCurrentUser';
import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronDown, CloudUpload, FileText, Grid2x2, Info, Lock, MapPin, X } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { repositories } from '../../services';
import type { RequestType } from '../../data/contracts/request';
import { REQUEST_ICON } from './requestUi';
import './requests.css';

const TYPES: { type: RequestType; title: string; sub: string }[] = [
  { type: 'PAUSE', title: 'Pause', sub: 'Hold membership temporarily' }, { type: 'VACATE', title: 'Vacate', sub: 'Surrender study desk' },
  { type: 'SEAT_CHANGE', title: 'Seat Change', sub: 'Relocate workstation' }, { type: 'SHIFT_CHANGE', title: 'Shift Change', sub: 'Adjust daily timing slot' },
];
const MIN = 15, MAX = 300;

export const CreateRequestPage: React.FC = () => {
  const { data: me } = useCurrentStudent();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<RequestType>('SEAT_CHANGE');
  const [seat, setSeat] = useState('A6');
  const [reason, setReason] = useState('');
  const [file, setFile] = useState<{ name: string; size: string } | null>(null);
  const [policy, setPolicy] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ok = reason.trim().length >= MIN;
  const submit = async () => {
    if (!ok) return;
    setBusy(true); setError('');
    try { await repositories.requests.create({ type, desiredSeat: seat, reason, attachmentName: file?.name }); navigate('/requests', { replace: true }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not submit the request.'); setBusy(false); }
  };
  return (
    <div className="stack">
      <AppBar title="New Request" />
      <div className="row row--between">
        <span className="eyebrow row" style={{ gap: 6 }}><span className="tile tile--dark" style={{ width: 20, height: 20, borderRadius: '50%', fontSize: 10 }}>1</span>Step 1 of 1 • Desk Services</span>
        <StatusBadge variant="success" label="• Active Member" />
      </div>
      <div>
        <h2 className="h-title">Select Request Type</h2>
        <p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)', marginTop: 6 }}>Submit desk changes, membership freezes, or seat relocations.</p>
      </div>
      <div className="type-grid" role="radiogroup" aria-label="Request type">
        {TYPES.map((t) => (
          <button key={t.type} type="button" role="radio" aria-checked={type === t.type} className={`type-card ${type === t.type ? 'type-card--on' : ''}`} onClick={() => setType(t.type)}>
            {type === t.type && <span className="type-card__sel">SELECTED</span>}
            <span className="tile tile--round">{REQUEST_ICON[t.type]}</span><b>{t.title}</b><small>{t.sub}</small>
          </button>
        ))}
      </div>
      <div className="sec-title"><h2>{TYPES.find((t) => t.type === type)?.title} Details</h2><StatusBadge variant="neutral" label="Relocation" /></div>
      <Card padding="md">
        <div className="row"><span className="tile">{REQUEST_ICON.SEAT_CHANGE}</span>
          <div style={{ flex: 1 }}><span className="eyebrow">Current Seat</span><p style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700 }}>{me?.seatCode ?? '—'} <small className="u-text-secondary" style={{ fontSize: 'var(--font-size-xs)', fontWeight: 400 }}>• Your current desk</small></p></div>
          <Lock size={16} className="u-text-tertiary" /></div>
      </Card>
      <Card padding="md">
        <div className="field-label"><span>Desired Seat <i>*</i></span><span style={{ textTransform: 'none', letterSpacing: 0 }}>Step 1 of 2</span></div>
        <div className="input-row"><MapPin size={16} /><input aria-label="Desired seat" value={seat} onChange={(e) => setSeat(e.target.value)} />
          <Button size="sm" leadingIcon={<></>} trailingIcon={<Grid2x2 size={14} />} onClick={() => navigate('/seats')}>Matrix</Button></div>
        <p className="note" style={{ background: 'transparent', padding: '10px 0 0' }}><Info size={14} style={{ flexShrink: 0, color: '#D9921A' }} />Requires desk staff vacancy verification & live hall audit.</p>
      </Card>
      <Card padding="md">
        <div className="field-label"><span>Reason for Request <i>*</i></span><span style={{ textTransform: 'none', letterSpacing: 0 }}>{reason.length} / {MAX}</span></div>
        <textarea className="textarea" aria-label="Reason" maxLength={MAX} value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="row row--between" style={{ fontSize: 'var(--font-size-xs)', marginTop: 10, color: ok ? 'var(--color-status-success-text)' : 'var(--color-status-danger-text)' }}>
          <span className="row" style={{ gap: 4 }}><CheckCircle2 size={12} />Min. {MIN} characters {ok ? 'met' : 'required'}</span><span className="u-text-secondary">Clear reasons expedite review</span>
        </div>
      </Card>
      <Card padding="md">
        <div className="field-label"><span>Attachment (Optional)</span><span style={{ textTransform: 'none', letterSpacing: 0 }}>PDF, PNG, JPG</span></div>
        <input ref={fileRef} type="file" hidden accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile({ name: f.name, size: `${(f.size / 1048576).toFixed(1)} MB` }); }} />
        <button type="button" className="upload" onClick={() => fileRef.current?.click()}><span className="tile tile--round" style={{ background: 'var(--color-surface)' }}><CloudUpload size={18} /></span>Tap to upload supporting document<small>Medical slip, company shift letter, or hall photo (Max 5MB)</small></button>
        {file && <div className="file-row"><FileText size={16} /><div style={{ flex: 1 }}><b>{file.name}</b><small>{file.size} • Ready</small></div><button className="link-btn" aria-label="Remove file" onClick={() => setFile(null)}><X size={16} /></button></div>}
      </Card>
      <button className="accordion" aria-expanded={policy} onClick={() => setPolicy(!policy)}><span className="row" style={{ gap: 8 }}><Info size={14} />Desk Policy & Requirements</span><ChevronDown size={16} style={{ transform: policy ? 'rotate(180deg)' : undefined }} /></button>
      {policy && <Card padding="md"><div className="row" style={{ alignItems: 'flex-start' }}><Info size={16} color="#D9921A" /><div><b style={{ fontSize: 'var(--font-size-sm)' }}>Advance Notice</b><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)', marginTop: 4 }}>Desk relocations and pauses require minimum 24-hour advance notice. Dates must fall within your active cycle.</p></div></div></Card>}
      {error && <div className="note" role="alert">{error}</div>}
      <Button size="lg" fullWidth disabled={!ok} loading={busy} onClick={submit}>Submit Request</Button>
      <p className="footnote">You can track status and response timeline in <b style={{ color: 'var(--color-text-primary)' }}>Requests</b>.</p>
    </div>
  );
};
export default CreateRequestPage;
