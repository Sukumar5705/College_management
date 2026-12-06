import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, GraduationCap, User } from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader';
import { IconButton } from '../../components/ui/IconButton';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { AttendanceCard, FeesCard, MembershipCard, MySeatCard, QuickActions, RecentRequestCard } from './HomeCards';
import './student-home.css';

export const StudentHomePage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.dashboard.getStudentHome());
  return (
    <div className="stack stack--wide home-grid">
      <PageHeader
        className="page-header--flush desktop-hidden" title="Abhyasika" subtitle="Student Portal"
        leading={<span className="home-brand"><GraduationCap size={20} /></span>}
        actions={<>
          <IconButton aria-label="Notifications" showDot icon={<Bell size={16} />} onClick={() => navigate('/facilities')} />
          <IconButton aria-label="Profile" icon={<User size={16} />} onClick={() => navigate('/profile/edit')} />
        </>}
      />
      <AsyncBoundary state={state}>
        {(d) => (
          <div className="desk-grid home-cols">
            <div className="home-greet area-greet">
              <div><h2>Good morning, {d.studentFirstName}</h2><p>Here's your study space for today.</p></div>
              <span className="date-pill"><CalendarDays size={14} />{d.todayLabel}</span>
            </div>
            <div className="area-seat"><MySeatCard seat={d.seat} navigate={navigate} /></div>
            <div className="area-mem"><MembershipCard data={d.membership} onClick={() => navigate('/membership')} /></div>
            <div className="duo area-duo">
              <FeesCard data={d.fees} onClick={() => navigate('/fees')} />
              <AttendanceCard data={d.attendance} onClick={() => navigate('/attendance')} />
            </div>
            <div className="area-quick"><QuickActions navigate={navigate} /></div>
            {d.recentRequest && <div className="area-recent"><RecentRequestCard data={d.recentRequest} navigate={navigate} /></div>}
          </div>
        )}
      </AsyncBoundary>
    </div>
  );
};
export default StudentHomePage;
