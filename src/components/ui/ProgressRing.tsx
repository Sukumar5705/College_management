import React from 'react';
import './ProgressRing.css';

export interface ProgressRingProps { value: number; label?: string; size?: number; thickness?: number; className?: string; }
/** Circular progress (attendance rate, membership cycle). */
export const ProgressRing: React.FC<ProgressRingProps> = ({ value, label, size = 104, thickness = 7, className = '' }) => {
  const v = Math.min(100, Math.max(0, value));
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className={['ring', className].filter(Boolean).join(' ')} style={{ width: size, height: size }} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring__track" strokeWidth={thickness} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} className="ring__value" strokeWidth={thickness} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="ring__text"><strong style={size < 80 ? { fontSize: Math.round(size * 0.26) } : undefined}>{Math.round(v)}%</strong>{label && <span>{label}</span>}</div>
    </div>
  );
};
export default ProgressRing;
