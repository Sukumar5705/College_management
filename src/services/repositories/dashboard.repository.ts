import type { Period } from '../../data/contracts/admin';
import type { ActivityRecord, OperationsDashboardData, OwnerDashboardData, StudentHomeData } from '../../data/contracts/dashboard';
export interface DashboardRepository {
  getStudentHome(): Promise<StudentHomeData>;
  getOperations(): Promise<OperationsDashboardData>;
  getOwner(filters?: { branchId?: string; period?: Period }): Promise<OwnerDashboardData>;
  getHistory(): Promise<ActivityRecord[]>;
}
