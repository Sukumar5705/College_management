import type { NewRequestInput, RequestDetail, RequestSummaryItem } from '../../data/contracts/request';
export interface RequestsRepository {
  list(): Promise<RequestSummaryItem[]>;
  get(id: string): Promise<RequestDetail>;
  create(input: NewRequestInput): Promise<RequestSummaryItem>;
  cancel(id: string): Promise<void>;
}
