import React from 'react';
import './PageHeader.css';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode; // back button, brand mark, etc.
  actions?: React.ReactNode; // trailing icon buttons
  className?: string;
}

/**
 * Shared page-level header. Student and Study Hub headers each keep their
 * own branding/composition (see StudentHeader / StudyHubHeader) but both
 * render through this primitive for title/subtitle/actions layout.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, leading, actions, className = '' }) => (
  <header className={['page-header', className].filter(Boolean).join(' ')}>
    <div className="page-header__start">
      {leading}
      <div>
        <h1 className="page-header__title">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="page-header__actions">{actions}</div>}
  </header>
);

export default PageHeader;
