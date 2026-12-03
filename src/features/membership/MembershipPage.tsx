import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, CalendarDays, Check, Flag, History, Sliders, Snowflake, Sunrise } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { mapMembershipStatus } from '../../components/ui/statusMappers';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { APP_TODAY } from '../../data/mock/clock';
import { daysBetween, formatDate } from '../../utils/date';
import './membership.css';

export const MembershipPage: React.FC = () => {
  const navigate = useNavigate();
  const state = useAsync(() => repositories.membership.getDetails());
  return (
    <div className="stack">
      <AppBar title="My Membership" />
      <AsyncBoundary state={state}>
        {({ current: m, history }) => {
          const elapsed = daysBetween(m.startDate, APP_TODAY), left = daysBetween(APP_TODAY, m.endDate);
          const pct = Math.round((elapsed / m.cycleDays) * 100);
          const spec = [
            { icon: <CalendarCheck size={16} />, label: 'Duration', value: m.duration, sub: 'Standard Term' }, { icon: <Snowflake size={16} />, label: 'Seat Type', value: m.seatType, sub: m.seatLocation },
            { icon: <Sunrise size={16} />, label: 'Shift', value: m.shift, sub: m.shiftWindow }, { icon: <CalendarDays size={16} />, label: 'Dates', value: m.datesLabel, sub: 'Cycle Year 2026' }];
          return (
            <>
              <Card padding="lg">
                <div className="row row--between"><span className="eyebrow">Current Plan</span><StatusBadge {...mapMembershipStatus(m.status)} label="• ACTIVE" /></div>
                <h2 className="h-title" style={{ margin: '4px 0 var(--space-4)' }}>{m.planName}</h2>
                <Card variant="silver" padding="lg" className="row row--between">
                  <div><p className="mem-days"><b>{left}</b> days left</p><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>{elapsed} of {m.cycleDays} days<br />elapsed in cycle</p></div>
                  <ProgressRing value={pct} size={64} thickness={5} />
                </Card>
                <div className="row row--between" style={{ marginTop: 'var(--space-4)', fontSize: 'var(--font-size-sm)' }}><span className="row" style={{ gap: 6 }}><CalendarCheck size={14} />Valid until {formatDate(m.endDate).replace(/ (\d{4})/, ' $1').replace('Oct', 'October')}</span><span className="u-text-secondary">Auto-renew {m.autoRenew ? 'on' : 'off'}</span></div>
              </Card>
              <section>
                <SectionHeader title="Allocation Specifics" actionLabel={m.zone} />
                <div className="duo">{spec.map((s) => (
                  <Card key={s.label} padding="md"><span className="tile tile--round">{s.icon}</span><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-xs)', margin: '12px 0 4px' }}>{s.label}</p><b style={{ fontSize: 'var(--font-size-lg)' }}>{s.value}</b><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-xs)', marginTop: 4 }}>{s.sub}</p></Card>))}</div>
              </section>
              <Card padding="lg">
                <div className="row row--between"><h3 className="h-title" style={{ fontSize: 'var(--font-size-lg)' }}>Active Cycle Timeline</h3><span className="u-text-secondary" style={{ fontSize: 'var(--font-size-xs)' }}>Day {elapsed} / {m.cycleDays}</span></div>
                <div className="cyc">
                  <div><span className="tile tile--dark tile--round" style={{ width: 28, height: 28 }}><Check size={14} /></span><b>Started</b><small>01 Oct</small></div>
                  <div className="cyc__mid"><span className="cyc__dot" /><b>Today</b><small>06 Oct</small></div>
                  <div className="cyc__end"><span className="tile tile--round" style={{ width: 28, height: 28 }}><Flag size={13} /></span><b>Expiry</b><small>28 Oct</small></div>
                </div>
              </Card>
              <section>
                <SectionHeader title="Membership History" actionLabel="Past Cycles" />
                <Card padding="none">{history.map((h, i) => (
                  <div key={h.id} className="row" style={{ padding: 'var(--space-4)', borderTop: i ? '1px solid var(--color-border)' : 'none' }}>
                    <span className="tile tile--round"><History size={16} /></span>
                    <div style={{ flex: 1 }}><b>{h.planName}</b><p className="u-text-secondary" style={{ fontSize: 'var(--font-size-sm)' }}>{formatDate(h.startDate, false)} – {formatDate(h.endDate)}</p></div>
                    <StatusBadge {...mapMembershipStatus(h.status)} />
                  </div>))}</Card>
              </section>
              <Button size="lg" fullWidth leadingIcon={<Sliders size={16} />} onClick={() => navigate('/requests/new')}>Request Change</Button>
              <p className="footnote">Need to change shifts, desk type, or pause membership? Submit a request to the center admin.</p>
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
export default MembershipPage;
