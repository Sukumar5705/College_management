import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User } from 'lucide-react';
import { IconButton } from '../ui/IconButton';
import './AppBar.css';

export interface AppBarProps {
  title: string;
  /** trailing controls; defaults to the dark profile button */
  actions?: React.ReactNode;
  backTo?: string;
  onProfile?: () => void;
  centered?: boolean;
}

/** Full-bleed top bar of inner screens: back button, title, trailing actions. */
export const AppBar: React.FC<AppBarProps> = ({ title, actions, backTo, onProfile, centered }) => {
  const navigate = useNavigate();
  return (
    <header className={`app-bar ${centered ? 'app-bar--centered' : ''}`}>
      <IconButton aria-label="Back" variant="muted" size="sm" icon={<ArrowLeft size={18} />} onClick={() => (backTo ? navigate(backTo) : navigate(-1))} />
      <h1 className="app-bar__title">{title}</h1>
      <div className="app-bar__actions">
        {actions}
        <IconButton aria-label="Profile" variant="dark" size="sm" icon={<User size={16} />} onClick={onProfile ?? (() => navigate('/profile/edit'))} />
      </div>
    </header>
  );
};
export default AppBar;
