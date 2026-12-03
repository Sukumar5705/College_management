import type { MembershipDetails } from '../../data/contracts/membership';
export interface MembershipRepository { getDetails(): Promise<MembershipDetails>; }
