import type { FeeAccount } from '../../data/contracts/fee';
export interface FeesRepository { getAccount(): Promise<FeeAccount>; }
