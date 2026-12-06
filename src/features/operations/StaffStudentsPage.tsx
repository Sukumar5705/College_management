import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { EmptyState } from '../../components/shared/EmptyState';
import { FilterBar } from '../../components/shared/FilterBar';
import { SearchBar } from '../../components/shared/SearchBar';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapMembershipStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { DataTable } from '../../components/shared/DataTable';
import { formatDate } from '../../utils/date';
import './staff.css';

export const StaffStudentsPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.staff.listStudents());
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const list = useMemo(() => {
    const v = q.trim().toLowerCase();
    return (state.data ?? []).filter((s) => (status === 'all' || s.status === status) && (!v || [s.fullName, s.code, s.phone, s.seatCode ?? ''].some((f) => f.toLowerCase().includes(v))));
  }, [state.data, q, status]);
  const count = (s: string) => (state.data ?? []).filter((x) => x.status === s).length;
  return (
    <div className="stack">
      <AppBar title="Students" backTo="/staff/dashboard" onProfile={() => navigate('/staff/settings')} />
      <SearchBar value={q} onChange={setQ} placeholder="Search name, code, phone or seat" />
      <FilterBar activeValue={status} onChange={setStatus} options={[{ value: 'all', label: 'All', count: state.data?.length }, { value: 'ACTIVE', label: 'Active', count: count('ACTIVE') }, { value: 'EXPIRING', label: 'Expiring', count: count('EXPIRING') }, { value: 'EXPIRED', label: 'Expired', count: count('EXPIRED') }]} />
      <AsyncBoundary state={state}>
        {() => list.length === 0 ? <Card><EmptyState title="No students found" description="Try a different search or filter." /></Card> : (
          <><div className="only-desktop"><DataTable caption="Students" rows={list} rowKey={(r) => r.id} onRowClick={(r) => navigate(`/staff/students/${r.id}`)} columns={[
            { key: 'n', header: 'Student', sortValue: (r) => r.fullName, render: (r) => <><b>{r.fullName}</b><br /><small>{r.code}</small></> }, { key: 'p', header: 'Phone', render: (r) => r.phone },
            { key: 'pl', header: 'Plan / shift', sortValue: (r) => r.plan, render: (r) => `${r.plan} • ${r.shift}` }, { key: 's', header: 'Seat', sortValue: (r) => r.seatCode ?? '', render: (r) => r.seatCode ?? 'No seat' },
            { key: 'v', header: 'Valid till', sortValue: (r) => r.validTill, render: (r) => formatDate(r.validTill) }, { key: 'st', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge {...mapMembershipStatus(r.status)} /> }]} /></div>
          <Card padding="md" className="only-mobile">{list.map((s) => (
            <button key={s.id} className="srow" onClick={() => navigate(`/staff/students/${s.id}`)}>
              <Avatar name={s.fullName} /><div><b>{s.fullName}</b><small>{s.code} • {s.seatCode ? `Seat ${s.seatCode}` : 'No seat'} • {s.plan}</small></div><StatusBadge {...mapMembershipStatus(s.status)} />
            </button>))}</Card></>)}
      </AsyncBoundary>
      <Button size="lg" fullWidth leadingIcon={<UserPlus size={18} />} onClick={() => navigate('/staff/students/new')}>Add Student</Button>
    </div>
  );
};
export default StaffStudentsPage;
