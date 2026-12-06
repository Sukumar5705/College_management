import * as seed from '../../data/mock/seed';
import { APP_TODAY } from '../../data/mock/clock';

/**
 * The ONE shared in-memory database. Student, Staff and Owner repositories all read and write this object
 * (through ./domain and ./reports) so a change made in one role is visible in the others.
 * It is mock data only: it lives in memory and resets on reload (or via resetDb()).
 */
const fresh = () => ({
  branches: structuredClone(seed.branches), staff: structuredClone(seed.staffMembers), plans: structuredClone(seed.plans),
  students: structuredClone(seed.students), seats: structuredClone(seed.seats), dues: structuredClone(seed.dues), payments: structuredClone(seed.payments),
  checkIns: structuredClone(seed.checkIns), requests: structuredClone(seed.requests), tickets: structuredClone(seed.tickets), activities: structuredClone(seed.activities),
  membershipHistory: structuredClone(seed.membershipHistory), settings: { orgName: 'Abhyasika Study Hub', supportEmail: 'support@abhyasika.example', dueReminderDays: 3, sendReceipts: true }, seq: { ...seed.nextSeq },
});
export const db = fresh();
export const resetDb = () => { Object.assign(db, fresh()); };

export class DomainError extends Error {
  constructor(public code: 'NOT_FOUND' | 'VALIDATION_ERROR' | 'CONFLICT', message: string) { super(message); this.name = 'DomainError'; }
}
export const notFound = (what: string): never => { throw new DomainError('NOT_FOUND', `${what} not found.`); };
export const invalid = (message: string): never => { throw new DomainError('VALIDATION_ERROR', message); };
export const conflict = (message: string): never => { throw new DomainError('CONFLICT', message); };

/** "Now" for the demo: the fixed demo date with the real wall-clock time. */
export const nowIso = () => { const d = new Date(); return `${APP_TODAY}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export const TODAY = APP_TODAY;
