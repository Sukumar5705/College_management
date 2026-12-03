import React from 'react';
import './Timeline.css';

export interface TimelineEvent {
  label: string;
  timestamp: string;
  note?: string;
  state?: 'done' | 'current' | 'pending';
}

export interface TimelineProps {
  events: TimelineEvent[];
  className?: string;
}

/** Status history — used by Requests, Tickets and Payments detail views. */
export const Timeline: React.FC<TimelineProps> = ({ events, className = '' }) => (
  <ol className={['timeline', className].filter(Boolean).join(' ')}>
    {events.map((event, idx) => (
      <li key={idx} className={`timeline__event timeline__event--${event.state ?? 'done'}`}>
        <span className="timeline__dot" aria-hidden="true" />
        <div className="timeline__content">
          <p className="timeline__label">{event.label}</p>
          {event.note && <p className="timeline__note">{event.note}</p>}
          <span className="timeline__timestamp">{event.timestamp}</span>
        </div>
      </li>
    ))}
  </ol>
);

export default Timeline;
