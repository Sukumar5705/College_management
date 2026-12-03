import type { AttendanceOverview } from '../../data/contracts/attendance';
export interface AttendanceRepository { getOverview(): Promise<AttendanceOverview>; }
