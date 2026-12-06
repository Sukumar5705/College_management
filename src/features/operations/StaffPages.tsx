import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActivityFeed } from '../../components/shared/ActivityFeed';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { FilterBar } from '../../components/shared/FilterBar';
import { PageHeader } from '../../components/shared/PageHeader';
import { SearchBar } from '../../components/shared/SearchBar';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { toActivityItem } from './activityMapper';
import './operations.css';

const ROLE = { DESK_OPERATOR: 'Desk Operator', MANAGER: 'Manager', FACILITIES: 'Facilities' } as const;

export const StaffHistoryPage: React.FC = () => {
  const state = useAsync(() => repositories.staff.listActivity());
  const [kind, setKind] = useState('all'), [q, setQ] = useState(''), [day, setDay] = useState('all');
  return (
    <div className="stack">
      <PageHeader className="page-header--flush" title="History" subtitle="Desk activity from shared records" />
      <SearchBar value={q} onChange={setQ} placeholder="Filter by student name" />
      <FilterBar activeValue={kind} onChange={setKind} options={[{ value: 'all', label: 'All' }, { value: 'admission', label: 'Admissions' }, { value: 'payment', label: 'Payments' }, { value: 'checkin', label: 'Check-ins' }, { value: 'swap', label: 'Requests / seats' }, { value: 'facility', label: 'Facility' }]} />
      <FilterBar activeValue={day} onChange={setDay} options={[{ value: 'all', label: 'Any date' }, { value: 'today', label: 'Today' }]} />
      <AsyncBoundary state={state}>
        {(all) => {
          const rows = all.filter((a) => (kind === 'all' || a.kind === kind) && (day === 'all' || a.at.startsWith('2026-10-06')) && (!q.trim() || a.title.toLowerCase().includes(q.trim().toLowerCase())));
          return <Card padding="lg">{rows.length === 0 ? <p className="note">No activity matches.</p> : <ActivityFeed className="ops-activity" title="" items={rows.map((a) => toActivityItem({ id: a.id, kind: a.kind, title: a.title, subtitle: a.subtitle, timeLabel: a.at.slice(11, 16) ? `${a.at.slice(0, 10)} ${a.at.slice(11, 16)}` : a.at, badge: a.badge, amount: a.amount }))} />}</Card>;
        }}
      </AsyncBoundary>
    </div>
  );
};

export const StaffProfilePage: React.FC = () => {
  const state = useAsync(() => repositories.staff.getProfile());
  const [form, setForm] = useState<{ fullName: string; phone: string; email: string } | null>(null);
  const [msg, setMsg] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const save = async () => { if (!form) return; setBusy(true); setErr(''); setMsg(''); try { await repositories.staff.updateProfile(form); setMsg('Profile saved.'); setForm(null); state.reload(); } catch (e) { setErr(e instanceof Error ? e.message : 'Could not save.'); } finally { setBusy(false); } };
  return (
    <div className="stack">
      <PageHeader className="page-header--flush" title="My profile" subtitle="Staff account" />
      <AsyncBoundary state={state}>
        {(p) => {
          const v = form ?? { fullName: p.fullName, phone: p.phone, email: p.email };
          return (
            <Card padding="lg" className="stack">
              <div className="row"><Avatar name={p.fullName} size="large" /><div><b>{p.fullName}</b><p className="note">{ROLE[p.role]} • {p.branchName} • ID {p.id}</p></div></div>
              <div className="own-form">
                <label>Full name<input value={v.fullName} onChange={(e) => setForm({ ...v, fullName: e.target.value })} /></label>
                <label>Phone<input value={v.phone} onChange={(e) => setForm({ ...v, phone: e.target.value })} /></label>
                <label>Email<input type="email" value={v.email} onChange={(e) => setForm({ ...v, email: e.target.value })} /></label>
                <p className="note">Role and branch are managed by the owner.</p>
                {err && <p className="err" role="alert">{err}</p>}{msg && <p className="toast" role="status">{msg}</p>}
                <div><Button loading={busy} disabled={!form} onClick={save}>Save profile</Button></div>
              </div>
            </Card>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};

export const StaffSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.staff.getProfile());
  const [msg, setMsg] = useState('');
  const toggle = async (key: 'notifyRequests' | 'notifyDues', value: boolean) => { await repositories.staff.updateProfile({ [key]: value }); setMsg('Preference saved.'); state.reload(); };
  return (
    <div className="stack">
      <PageHeader className="page-header--flush" title="Settings" subtitle="Notification preferences" />
      <AsyncBoundary state={state}>
        {(p) => (
          <Card padding="lg" className="stack">
            <label className="row"><input type="checkbox" checked={p.notifyRequests} onChange={(e) => toggle('notifyRequests', e.target.checked)} /> Alert me when a new student request arrives</label>
            <label className="row"><input type="checkbox" checked={p.notifyDues} onChange={(e) => toggle('notifyDues', e.target.checked)} /> Alert me about overdue fees</label>
            <p className="note">Preferences are saved to demo data. No notifications are actually sent.</p>
            {msg && <p className="toast" role="status">{msg}</p>}
            <Button variant="outline" fullWidth onClick={() => navigate('/staff/profile')}>Edit profile</Button>
            <Button variant="muted" fullWidth onClick={() => navigate('/home')}>Leave staff view (demo — no real sign-out)</Button>
          </Card>)}
      </AsyncBoundary>
    </div>
  );
};
