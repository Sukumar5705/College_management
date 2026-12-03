import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, ChevronRight, CreditCard, HelpCircle, LogOut, UserPen, Wrench } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import '../requests/requests.css';
import { useCurrentStudent } from '../../hooks/useCurrentUser';

export const MorePage: React.FC = () => {
  const navigate = useNavigate();
  const { data: s } = useCurrentStudent();
  const items = [
    { icon: <UserPen size={18} />, label: 'Edit Profile', to: '/profile/edit' }, { icon: <CreditCard size={18} />, label: 'My Membership', to: '/membership' },
    { icon: <Building size={18} />, label: 'Seat Selection', to: '/seats' }, { icon: <Wrench size={18} />, label: 'Facilities & Tickets', to: '/facilities' },
    { icon: <HelpCircle size={18} />, label: 'Help & Contact', to: '/more' },
  ];
  return (
    <div className="stack">
      <AppBar title="More" />
      <Card padding="md" className="row"><Avatar name={s?.fullName ?? 'Student'} src={s?.photoUrl} size="large" /><div><b style={{ fontSize: 'var(--font-size-lg)' }}>{s?.fullName ?? '…'}</b><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>Seat {s?.seatCode} • Student Portal</p></div></Card>
      <Card padding="none">{items.map((i, n) => (
        <button key={i.label} className="row" onClick={() => navigate(i.to)} style={{ width: '100%', background: 'none', border: 'none', borderTop: n ? '1px solid var(--color-border)' : 'none', padding: 'var(--space-4)', cursor: 'pointer', textAlign: 'left' }}>
          <span className="tile tile--round">{i.icon}</span><b style={{ flex: 1, fontWeight: 500 }}>{i.label}</b><ChevronRight size={16} className="u-text-tertiary" /></button>))}</Card>
      <button className="cancel-btn" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}><LogOut size={14} style={{ verticalAlign: -2 }} /> Sign out</button>
    </div>
  );
};
export default MorePage;
