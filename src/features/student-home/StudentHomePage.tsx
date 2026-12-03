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
    <div className="stack">
      <PageHeader
        className="page-header--flush" title="Abhyasika" subtitle="Student Portal"
        leading={<span className="home-brand"><GraduationCap size={20} /></span>}
        actions={<>
          <IconButton aria-label="Notifications" showDot icon={<Bell size={16} />} onClick={() => navigate('/facilities')} />
          <IconButton aria-label="Profile" icon={<User size={16} />} onClick={() => navigate('/profile/edit')} />
        </>}
      />
      <AsyncBoundary state={state}>
        {(d) => (
          <>
            <div className="home-greet">
              <div><h2>Good morning, {d.studentFirstName}</h2><p>Here's your study space for today.</p></div>
              <span className="date-pill"><CalendarDays size={14} />{d.todayLabel}</span>
            </div>
            <MySeatCard seat={d.seat} navigate={navigate} />
            <MembershipCard data={d.membership} onClick={() => navigate('/membership')} />
            <div className="duo">
              <FeesCard data={d.fees} onClick={() => navigate('/fees')} />
              <AttendanceCard data={d.attendance} onClick={() => navigate('/attendance')} />
            </div>
            <QuickActions navigate={navigate} />
            <RecentRequestCard data={d.recentRequest} navigate={navigate} />
          </>
        )}
      </AsyncBoundary>
    </div>
  );
};
export default StudentHomePage;
