import type { RequestSummaryItem } from '../../data/contracts/request';
import type { SeatMap, SeatingOverview } from '../../data/contracts/seating';
export interface SeatingRepository {
  getOverview(): Promise<SeatingOverview>;
  getSeatMap(opts?: { flat?: boolean; room?: string }): Promise<SeatMap>;
  /** Creates a SEAT_CHANGE request. It is NOT an allocation until staff approve it. */
  requestSeat(code: string, reason: string): Promise<RequestSummaryItem>;
}
