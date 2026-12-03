import type { OperationsDashboardData, OwnerDashboardData, StudentHomeData, ActivityRecord } from '../../data/contracts/dashboard';
export interface DashboardRepository {
  getStudentHome(): Promise<StudentHomeData>;
  getOperations(): Promise<OperationsDashboardData>;
  getOwner(): Promise<OwnerDashboardData>;
  getHistory(): Promise<ActivityRecord[]>;
  getStudentDirectory(): Promise<{ id: string; name: string; seat: string; plan: string; status: string }[]>;
}
