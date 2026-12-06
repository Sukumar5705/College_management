import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppBar } from '../../components/shared/AppBar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { TextArea } from '../../components/ui/TextArea';
import { repositories } from '../../services';
import type { TicketCategory } from '../../data/contracts/facility-ticket';
import { CATEGORY_LABEL, TICKET_ICON } from './ticketUi';
import './facilities.css';

export const CreateTicketPage: React.FC = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState<TicketCategory>('cooling');
  const [location, setLocation] = useState('Room A • Seat A1');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'High' | 'Normal'>('Normal');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const err = description.trim().length < 10 ? 'Please describe the issue (min. 10 characters).' : '';
  const submit = async () => {
    setTouched(true); if (err) return;
    setBusy(true); setError(''); try { const t = await repositories.facilityTickets.create({ category, location, description, priority }); navigate(`/facilities/${t.id}`, { replace: true }); } catch (e) { setError(e instanceof Error ? e.message : 'Could not submit the ticket.'); setBusy(false); }
  };
  return (
    <div className="stack">
      <AppBar title="Report an Issue" />
      <Card padding="lg" className="stack">
        <div><p className="eyebrow" style={{ marginBottom: 8 }}>Category</p>
          <div className="cat-grid" role="radiogroup">{(Object.keys(CATEGORY_LABEL) as TicketCategory[]).map((c) => (
            <button key={c} type="button" role="radio" aria-checked={c === category} className={`cat ${c === category ? 'cat--on' : ''}`} onClick={() => setCategory(c)}>{TICKET_ICON[c]}{CATEGORY_LABEL[c]}</button>))}</div></div>
        <FormField label="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <TextArea label="Description" rows={4} placeholder="What's wrong? e.g. AC makes a buzzing sound" value={description} onChange={(e) => setDescription(e.target.value)} error={touched ? err : undefined} />
        <div><p className="eyebrow" style={{ marginBottom: 8 }}>Priority</p><div className="prio">{(['Normal', 'High'] as const).map((p) => <Button key={p} variant={priority === p ? 'primary' : 'muted'} onClick={() => setPriority(p)}>{p}</Button>)}</div></div>
      </Card>
      {error && <div className="note" role="alert">{error}</div>}
      <Button size="lg" fullWidth loading={busy} onClick={submit}>Submit Ticket</Button>
    </div>
  );
};
export default CreateTicketPage;
