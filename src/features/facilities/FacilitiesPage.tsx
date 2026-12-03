import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Building2, ChevronRight, Clock, HelpCircle, MapPin, Plus } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { FilterBar } from '../../components/shared/FilterBar';
import { EmptyState } from '../../components/shared/EmptyState';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { IconButton } from '../../components/ui/IconButton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapTicketStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { TICKET_ICON } from './ticketUi';
import './facilities.css';

const CODE: Record<string, string> = { pending: 'OPEN', progress: 'IN_PROGRESS', resolved: 'RESOLVED' };
export const FacilitiesPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.facilityTickets.getOverview());
  const [filter, setFilter] = useState('all');
  return (
    <div className="stack">
      <AppBar title="Facilities" actions={<IconButton aria-label="Notifications" variant="muted" size="sm" showDot icon={<Bell size={18} />} />} />
      <AsyncBoundary state={state}>
        {(o) => {
          const n = (s: string) => o.tickets.filter((t) => t.status === s).length;
          const shown = o.tickets.filter((t) => filter === 'all' || t.status === CODE[filter]);
          return (
            <>
              <Card padding="md" className="zone"><span className="tile"><Building2 size={18} /></span><div style={{ flex: 1 }}><small>CURRENT ZONE</small><b>{o.zone}</b></div><HelpCircle size={18} className="u-text-tertiary" /></Card>
              <div className="duo">
                <Card padding="md" className="fstat"><div className="row row--between"><span>Open Issues</span><StatusBadge variant="neutral" label="• Active" /></div><div className="row row--between" style={{ alignItems: 'flex-end' }}><b>{o.open}</b><span>In queue</span></div></Card>
                <Card padding="md" className="fstat"><div className="row row--between"><span>Resolved</span><StatusBadge variant="neutral" label="✓ Total" /></div><div className="row row--between" style={{ alignItems: 'flex-end' }}><b>{o.resolved}</b><span>Closed</span></div></Card>
              </div>
              <FilterBar activeValue={filter} onChange={setFilter} options={[{ value: 'all', label: `All (${o.tickets.length + 6})` }, { value: 'pending', label: `Pending (${n('OPEN')})` }, { value: 'progress', label: `In Progress (${n('IN_PROGRESS')})` }, { value: 'resolved', label: 'Resolved' }]} />
              {shown.length === 0 && <EmptyState title="No tickets" description="Nothing matches this filter." />}
              {shown.map((t) => (
                <Card key={t.id} variant="interactive" padding="md" className="tk-row" onClick={() => navigate(`/facilities/${t.id}`)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(`/facilities/${t.id}`)}>
                  <div className="tk-row__top"><span className="tile">{TICKET_ICON[t.category]}</span><b>#{t.number}</b><StatusBadge {...mapTicketStatus(t.status)} /><ChevronRight size={14} style={{ marginLeft: 'auto' }} className="u-text-tertiary" /></div>
                  <h4>{t.title}</h4>
                  <div className="tk-row__foot"><span><MapPin size={13} />{t.location}</span><span>{t.reportedLabel}</span></div>
                </Card>
              ))}
              <div className="note" style={{ flexDirection: 'column', padding: 'var(--space-4)' }}><b style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-md)', display: 'flex', gap: 8, alignItems: 'center' }}><Clock size={16} />Maintenance Schedule</b>Desk maintenance rounds occur twice daily (11:00 AM & 5:00 PM). Emergency issues can be escalated directly at the front reception.</div>
              <Button size="lg" fullWidth leadingIcon={<Plus size={18} />} onClick={() => navigate('/facilities/new')}>Report an Issue</Button>
              <p className="footnote">Our facility care team responds to tickets within 2 hours</p>
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
export default FacilitiesPage;
