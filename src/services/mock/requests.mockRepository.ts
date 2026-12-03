import type { RequestsRepository } from '../repositories/requests.repository';
import type { RequestSummaryItem } from '../../data/contracts/request';
import { requestDetail, requestList } from '../../data/mock/requests.mock';
import { respond } from './latency';
let items: RequestSummaryItem[] = [...requestList];
const titles = { SEAT_CHANGE: 'Seat Change', PAUSE: 'Pause Membership', VACATE: 'Vacate Desk', SHIFT_CHANGE: 'Shift Change' } as const;
export const requestsMockRepository: RequestsRepository = {
  list: () => respond(items),
  get: (id) => { const s = items.find((r) => r.id === id) ?? items[0]; return respond({ ...requestDetail, ...s }); },
  create: (input) => {
    const n = 1043 + items.length - requestList.length;
    const item: RequestSummaryItem = { id: `req-${n}`, code: `REQ-2026-${n}`, type: input.type, title: titles[input.type], subtitle: input.reason.slice(0, 40),
      status: 'PENDING_REVIEW', from: 'Seat A-24', to: input.desiredSeat ? `Seat ${input.desiredSeat.split(' ')[0]}` : undefined, tag: 'Hall A', submittedAt: new Date().toISOString(), footer: 'Submitted just now • Desk Hall A' };
    items = [item, ...items];
    return respond(item, 500);
  },
  cancel: (id) => { items = items.map((r) => (r.id === id ? { ...r, status: 'CANCELLED', footer: 'Cancelled by student' } : r)); return respond(undefined, 300); },
};
