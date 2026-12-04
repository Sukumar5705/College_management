import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, MapPin } from 'lucide-react';
import { IconButton } from '../ui/IconButton';
import { Avatar } from '../ui/Avatar';
import './TopHeader.css';

export interface TopHeaderProps {
  context: string;
  dateLabel: string;
  user: { name: string; role: string };
  profilePath: string;
  bell?: { path: string; label: string; dot?: boolean };
}

/** Desktop top header: branch context, date, notifications and profile. Hidden on phones. */
export const TopHeader: React.FC<TopHeaderProps> = ({ context, dateLabel, user, profilePath, bell }) => {
  const navigate = useNavigate();
  return (
    <header className="topbar">
      <span className="topbar__context"><MapPin size={14} />{context}</span>
      <div className="topbar__right">
        <span className="topbar__date"><CalendarDays size={14} />{dateLabel}</span>
        {bell && <IconButton aria-label={bell.label} showDot={bell.dot} icon={<Bell size={16} />} onClick={() => navigate(bell.path)} />}
        <button type="button" className="topbar__user" onClick={() => navigate(profilePath)} aria-label={`${user.name} profile`}>
          <Avatar name={user.name} size="small" /><span><b>{user.name}</b><small>{user.role}</small></span>
        </button>
      </div>
    </header>
  );
};
export default TopHeader;
