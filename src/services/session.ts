import { CURRENT_STAFF_ID, CURRENT_STUDENT_ID } from '../data/mock/seed';

/** Demo session. There is no authentication: the three demo roles are fixed identities. A real backend supplies these from the session. */
export const session = { studentId: CURRENT_STUDENT_ID, staffId: CURRENT_STAFF_ID, ownerName: 'Meera Kulkarni' };
