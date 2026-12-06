import type { FeeAccount } from '../../data/contracts/fee';
import type { DeskPayment, PaymentMethod } from '../../data/contracts/staff';
export interface FeesRepository {
  getAccount(): Promise<FeeAccount>;
  /** Simulated (demo) payment of an invoice by the student. Never a real transaction. */
  payDue(dueId: string, method: PaymentMethod, amount?: number): Promise<DeskPayment>;
  getReceipt(paymentId: string): Promise<DeskPayment>;
}
