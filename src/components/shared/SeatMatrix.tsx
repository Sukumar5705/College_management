import React from 'react';
import type { SeatMap } from '../../data/contracts/seating';
import './SeatMatrix.css';

export interface SeatMatrixProps {
  map: SeatMap;
  /** code of the seat currently selected by the user */
  selected?: string | null;
  onSelect?: (code: string) => void;
  /** which statuses are tappable; staff view allows everything */
  selectable?: 'available' | 'all' | 'none';
  className?: string;
}

/** Shared seat grid used by Student Seat Selection and the Operations dashboard. */
export const SeatMatrix: React.FC<SeatMatrixProps> = ({ map, selected, onSelect, selectable = 'available', className = '' }) => (
  <div className={['seat-matrix', className].filter(Boolean).join(' ')}>
    <div className="seat-matrix__grid seat-matrix__cols" aria-hidden="true">
      {map.columns.map((c) => <span key={c}>{c}</span>)}
    </div>
    {map.rows.map((row) => (
      <div key={row.id} className="seat-matrix__grid">
        {row.cells.map((cell) => {
          if (cell.kind === 'pod') {
            const on = selected === cell.code;
            return (
              <button key={cell.code} type="button" aria-pressed={on} style={{ gridColumn: `span ${cell.span}` }}
                className={`seat seat--pod ${on ? 'seat--picked' : ''}`} onClick={() => onSelect?.(cell.code)}>
                {cell.label}<i className={`seat__dot seat__dot--${cell.dot}`} />
              </button>
            );
          }
          const picked = selected === cell.code;
          const can = selectable === 'all' || (selectable === 'available' && cell.status === 'available') || picked;
          const state = picked || cell.status === 'reserved' ? 'reserved' : cell.status;
          return (
            <button key={cell.code} type="button" disabled={!can} aria-pressed={picked} aria-label={`Seat ${cell.code}, ${state}`}
              className={`seat seat--${state}`} onClick={() => onSelect?.(cell.code)}>
              {cell.code}
            </button>
          );
        })}
      </div>
    ))}
  </div>
);

export const SeatLegend: React.FC<{ totals: SeatMap['totals'] }> = ({ totals }) => (
  <div className="seat-legend">
    <span><i className="seat-legend__dot seat-legend__dot--occupied" />Occupied ({totals.occupied})</span>
    <span><i className="seat-legend__dot seat-legend__dot--reserved" />Reserved / Selected ({totals.reserved})</span>
    <span><i className="seat-legend__dot seat-legend__dot--available" />Available ({totals.available})</span>
    {totals.maintenance != null && <span><i className="seat-legend__dot seat-legend__dot--maint" />Maintenance ({totals.maintenance})</span>}
  </div>
);
export default SeatMatrix;
