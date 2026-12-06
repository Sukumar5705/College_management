import { Navigate, Route, Routes } from 'react-router-dom';
import StudentLayout from '../layouts/StudentLayout';
import StudentStackLayout from '../layouts/StudentStackLayout';
import OperationsLayout from '../layouts/OperationsLayout';
import OwnerLayout from '../layouts/OwnerLayout';
import StudentHomePage from '../features/student-home/StudentHomePage';
import AttendancePage from '../features/attendance/AttendancePage';
import FeesPage from '../features/fees/FeesPage';
import RequestsPage from '../features/requests/RequestsPage';
import CreateRequestPage from '../features/requests/CreateRequestPage';
import RequestDetailPage from '../features/requests/RequestDetailPage';
import MembershipPage from '../features/membership/MembershipPage';
import SeatSelectionPage from '../features/seating/SeatSelectionPage';
import EditProfilePage from '../features/profile/EditProfilePage';
import FacilitiesPage from '../features/facilities/FacilitiesPage';
import CreateTicketPage from '../features/facilities/CreateTicketPage';
import TicketDetailPage from '../features/facilities/TicketDetailPage';
import MorePage from '../features/more/MorePage';
import OperationsDashboard from '../features/operations/OperationsDashboard';
import { StaffHistoryPage, StaffProfilePage, StaffSettingsPage } from '../features/operations/StaffPages';
import StaffStudentsPage from '../features/operations/StaffStudentsPage';
import StudentDetailPage from '../features/operations/StudentDetailPage';
import AdmissionPage from '../features/operations/AdmissionPage';
import FeeCollectionPage from '../features/operations/FeeCollectionPage';
import CheckInPage from '../features/operations/CheckInPage';
import StaffRequestsPage from '../features/operations/StaffRequestsPage';
import StaffSeatsPage from '../features/operations/StaffSeatsPage';
import StaffFacilityPage from '../features/operations/StaffFacilityPage';
import OwnerDashboard from '../features/owner/OwnerDashboard';
import { OwnerStaffPage, OwnerStudentDetailPage, OwnerStudentsPage } from '../features/owner/OwnerPeoplePages';
import { OwnerBranchDetailPage, OwnerBranchesPage, OwnerSeatsPage } from '../features/owner/OwnerBranchPages';
import { OwnerFinancePage, OwnerMembershipsPage, OwnerPlansPage } from '../features/owner/OwnerMoneyPages';
import { OwnerAttendancePage, OwnerFacilityPage, OwnerMorePage, OwnerReportsPage } from '../features/owner/OwnerReportPages';
import NotFoundPage from './NotFoundPage';
import ComponentShowcasePage from '../dev/ComponentShowcasePage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Student — tabbed screens */}
      <Route element={<StudentLayout />}>
        <Route index element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<StudentHomePage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/fees" element={<FeesPage />} />
        <Route path="/requests" element={<RequestsPage />} />
        <Route path="/more" element={<MorePage />} />
      </Route>
      {/* Student — stacked detail/form screens */}
      <Route element={<StudentStackLayout />}>
        <Route path="/requests/new" element={<CreateRequestPage />} />
        <Route path="/requests/:requestId" element={<RequestDetailPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/seats" element={<SeatSelectionPage />} />
        <Route path="/profile/edit" element={<EditProfilePage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/facilities/new" element={<CreateTicketPage />} />
        <Route path="/facilities/:ticketId" element={<TicketDetailPage />} />
      </Route>

      <Route element={<OperationsLayout />}>
        <Route path="/staff/dashboard" element={<OperationsDashboard />} />
        <Route path="/staff/history" element={<StaffHistoryPage />} />
        <Route path="/staff/students" element={<StaffStudentsPage />} />
        <Route path="/staff/students/new" element={<AdmissionPage />} />
        <Route path="/staff/students/:studentId" element={<StudentDetailPage />} />
        <Route path="/staff/fees" element={<FeeCollectionPage />} />
        <Route path="/staff/check-in" element={<CheckInPage />} />
        <Route path="/staff/requests" element={<StaffRequestsPage />} />
        <Route path="/staff/seats" element={<StaffSeatsPage />} />
        <Route path="/staff/facility" element={<StaffFacilityPage />} />
        <Route path="/staff/profile" element={<StaffProfilePage />} />
        <Route path="/staff/settings" element={<StaffSettingsPage />} />
      </Route>

      <Route element={<OwnerLayout />}>
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/students" element={<OwnerStudentsPage />} />
        <Route path="/owner/students/:studentId" element={<OwnerStudentDetailPage />} />
        <Route path="/owner/branches" element={<OwnerBranchesPage />} />
        <Route path="/owner/branches/:branchId" element={<OwnerBranchDetailPage />} />
        <Route path="/owner/seats" element={<OwnerSeatsPage />} />
        <Route path="/owner/staff" element={<OwnerStaffPage />} />
        <Route path="/owner/plans" element={<OwnerPlansPage />} />
        <Route path="/owner/memberships" element={<OwnerMembershipsPage />} />
        <Route path="/owner/fees" element={<OwnerFinancePage />} />
        <Route path="/owner/attendance" element={<OwnerAttendancePage />} />
        <Route path="/owner/facility" element={<OwnerFacilityPage />} />
        <Route path="/owner/reports" element={<OwnerReportsPage />} />
        <Route path="/owner/more" element={<OwnerMorePage />} />
      </Route>

      {import.meta.env.DEV && <Route path="/__dev/components" element={<ComponentShowcasePage />} />}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
