import type { SeatMap, SeatingOverview } from '../../data/contracts/seating';
export interface SeatingRepository {
  getOverview(): Promise<SeatingOverview>;
  getSeatMap(opts?: { flat?: boolean }): Promise<SeatMap>;
}
