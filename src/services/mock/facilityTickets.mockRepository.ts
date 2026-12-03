import type { FacilityTicketsRepository } from '../repositories/facilityTickets.repository';
import type { TicketDetail, TicketSummary } from '../../data/contracts/facility-ticket';
import { facilityOverview, ticketDetail } from '../../data/mock/facility-tickets.mock';
import { respond } from './latency';
let tickets: TicketSummary[] = [...facilityOverview.tickets];
let detail: TicketDetail = ticketDetail;
export const facilityTicketsMockRepository: FacilityTicketsRepository = {
  getOverview: () => respond({ ...facilityOverview, open: tickets.filter((t) => t.status !== 'RESOLVED').length, tickets }),
  get: (id) => respond({ ...detail, ...(tickets.find((t) => t.id === id) ?? tickets[0]) }),
  create: (input) => {
    const number = 1046 + tickets.length - facilityOverview.tickets.length;
    const t: TicketSummary = { id: `tk-${number}`, number, title: input.description.slice(0, 32) || 'New issue', category: input.category, status: 'OPEN', location: input.location, reportedLabel: 'Reported just now' };
    tickets = [t, ...tickets];
    return respond(t, 500);
  },
  addMessage: (_id, body) => { detail = { ...detail, messages: [...detail.messages, { author: 'You', role: 'STUDENT', time: 'Just now', body }] }; return respond(detail, 300); },
};
