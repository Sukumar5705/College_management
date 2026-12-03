import React from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, History, QrCode } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { IconButton } from '../../components/ui/IconButton';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import { APP_TODAY } from '../../data/mock/clock';
import type { AttendanceStatus } from '../../data/contracts/attendance';
import { formatDay, formatDuration, formatMonthShort, monthLabel, monthStartOffset } from '../../utils/date';
import './attendance.css';

const DOW = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const statusBadge = (s: string) => (s === 'present' ? { variant: 'success' as const, label: 'Present' } : s === 'late' ? { variant: 'warning' as const, label: 'Late' } : { variant: 'rejected' as const, label: 'Absent' });

export const AttendancePage: React.FC = () => {
  const state = useAsync(() => repositories.attendance.getOverview());
  return (
    <div className="stack">
      <AppBar title="Attendance" actions={<IconButton aria-label="Scan QR" variant="muted" size="sm" icon={<QrCode size={18} />} />} />
      <AsyncBoundary state={state}>
        {(a) => {
          const offset = monthStartOffset(`${a.month}-01`);
          const prevTail = [28, 29, 30].slice(3 - offset);
          const trailing = (7 - ((offset + a.days.length) % 7)) % 7;
          return (
            <>
              <Card padding="lg">
                <div className="att-top"><StatusBadge variant="neutral" label="THIS MONTH" /><StatusBadge variant="neutral" label={monthLabel(a.month)} /></div>
                <div className="att-summary">
                  <ProgressRing value={a.ratePercent} label="RATE" size={104} thickness={7} />
                  <div className="att-legend">
                    {([['present', a.present, 'days'], ['absent', a.absent, 'days'], ['late', a.late, 'day']] as const).map(([k, n, u]) => (
                      <div key={k}><span><i className={`dot dot--${k}`} />{k[0].toUpperCase() + k.slice(1)}</span><b>{n} {u}</b></div>
                    ))}
                  </div>
                </div>
              </Card>
              <Card padding="lg">
                <div className="cal__head">
                  <div className="row"><CalendarDays size={16} /><h3>Attendance<br />Calendar</h3></div>
                  <span className="cal__nav"><ChevronLeft size={14} /> Oct 2026 <ChevronRight size={14} color="#9CA3AF" /></span>
                </div>
                <div className="cal__legend">
                  {(['present', 'absent', 'late', 'upcoming'] as AttendanceStatus[]).map((k) => <span key={k}><i className={`dot dot--${k}`} />{k[0].toUpperCase() + k.slice(1)}</span>)}
                </div>
                <div className="cal__grid">
                  {DOW.map((d) => <span key={d} className="cal__dow">{d}</span>)}
                  {prevTail.map((d) => <div key={`p${d}`} className="cal__cell cal__cell--muted"><span>{d}</span></div>)}
                  {a.days.map((d) => (
                    <div key={d.date} className={`cal__cell ${d.date === APP_TODAY ? 'cal__cell--today' : ''} cal__cell--${d.status}`}>
                      <span>{formatDay(d.date)}</span>
                      {d.status !== 'upcoming' && <i className={`dot dot--${d.status}`} style={d.date === APP_TODAY ? { background: '#22A06B', bottom: -6 } : undefined} />}
                    </div>
                  ))}
                  {Array.from({ length: trailing }, (_, i) => <div key={`n${i}`} className="cal__cell cal__cell--muted"><span>{String(i + 1).padStart(2, '0')}</span></div>)}
                </div>
              </Card>
              <section>
                <SectionHeader title="Recent Attendance" actionLabel="Last 3 sessions" />
                <div className="stack" style={{ gap: 'var(--space-3)' }}>
                  {a.sessions.map((s) => (
                    <Card key={s.id} padding="md" className="sess">
                      <div className="sess__date"><b>{formatDay(s.date)}</b><small>{formatMonthShort(s.date)}</small></div>
                      <div className="sess__main">
                        <p>{s.shiftName}{s.date === APP_TODAY && <StatusBadge variant="neutral" label="Today" />}</p>
                        <small style={s.status === 'absent' ? { color: 'var(--color-status-danger-text)' } : undefined}>{s.shiftWindow}</small>
                      </div>
                      <div className="sess__end"><StatusBadge {...statusBadge(s.status)} /><span>{s.status === 'absent' ? '0h 00m' : formatDuration(s.durationMinutes)}</span></div>
                    </Card>
                  ))}
                </div>
              </section>
              <Button variant="secondary" fullWidth trailingIcon={<History size={14} />}>View Full History</Button>
            </>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
export default AttendancePage;
