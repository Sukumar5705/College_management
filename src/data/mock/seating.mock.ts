import type { SeatCell, SeatMap, SeatingOverview, SeatStatus } from '../contracts/seating';
const COLS = Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, '0'));
const available = new Set(['B5', 'A5', 'A6', 'B3', 'B8', 'C1', 'C7', 'C10', 'D6']);
const reserved = new Set(['A4', 'C4', 'D9']);
const status = (c: string): SeatStatus => (reserved.has(c) ? 'reserved' : available.has(c) ? 'available' : 'occupied');
const seat = (c: string): SeatCell => ({ kind: 'seat', code: c, status: status(c) });
const range = (r: string, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => seat(`${r}${from + i}`));

/** Pods group several desks (staff view). `flat` expands them back into plain seats (student view). */
export function buildSeatMap(flat: boolean): SeatMap {
  const rows = [
    { id: 'A', cells: range('A', 1, 10) },
    { id: 'B', cells: flat ? range('B', 1, 10) : [...range('B', 1, 3), { kind: 'pod', code: 'POD-B', label: 'Pod B (4)', span: 4, tone: 'dark', dot: 'green' } as SeatCell, ...range('B', 8, 10)] },
    { id: 'C', cells: range('C', 1, 10) },
    { id: 'D', cells: flat ? range('D', 1, 10) : [...range('D', 1, 2), { kind: 'pod', code: 'POD-D', label: 'Quiet D (3)', span: 3, tone: 'dark', dot: 'amber' } as SeatCell, ...range('D', 6, 10)] },
  ];
  return { hallId: 'hall-a', hallName: 'Study Hall A', floor: 'Ground Floor', columns: COLS, rows, totals: { occupied: 198, reserved: 6, available: 42, capacity: 240 } };
}
const shift = (id: string, name: string, start: string, end: string) => ({ id, name, start, end });
export const seatingOverview: SeatingOverview = {
  allocation: { seatCode: 'A-24', deskName: 'Quiet Pod', floor: 'Floor 1', hall: 'Study Hall A', room: 'Room A', roomHall: 'Quiet Study Hall', shift: shift('morning', 'Morning Shift', '6:00 AM', '12:00 PM'), branch: 'Main Branch (FC Road, Pune)' },
  shifts: [shift('morning', 'Morning', '06:00 AM', '12:00 PM'), shift('afternoon', 'Afternoon', '12:00 PM', '06:00 PM'), shift('evening', 'Evening', '06:00 PM', '11:00 PM'), shift('full', 'Full Day', '24 Hours', '(Flexible)')],
  halls: [{ id: 'all', name: 'All Halls' }, { id: 'hall-a', name: 'Study Hall A' }, { id: 'hall-b', name: 'Study Hall B' }],
};
