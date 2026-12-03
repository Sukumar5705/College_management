import type { FacilityOverview, NewTicketInput, TicketDetail, TicketSummary } from '../../data/contracts/facility-ticket';
export interface FacilityTicketsRepository {
  getOverview(): Promise<FacilityOverview>;
  get(id: string): Promise<TicketDetail>;
  create(input: NewTicketInput): Promise<TicketSummary>;
  addMessage(id: string, body: string): Promise<TicketDetail>;
}
