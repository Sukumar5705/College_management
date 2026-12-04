import type { Id, ShiftSlot } from './common';
export type SeatStatus = 'occupied' | 'available' | 'reserved' | 'selected' | 'maintenance';
export type SeatCell =
  | { kind: 'seat'; code: string; status: SeatStatus }
  | { kind: 'pod'; code: string; label: string; span: number; tone: 'dark' | 'accent'; dot: 'green' | 'amber' };
export interface SeatMap {
  hallId: Id; hallName: string; floor: string; columns: string[]; rows: { id: string; cells: SeatCell[] }[];
  totals: { occupied: number; reserved: number; available: number; capacity: number; maintenance?: number };
}
export interface SeatAllocation { seatCode: string; deskName: string; floor: string; hall: string; room: string; roomHall: string; shift: ShiftSlot; branch: string; }
export interface SeatingOverview { allocation: SeatAllocation; shifts: ShiftSlot[]; halls: { id: Id; name: string }[]; }
