import type { Repositories } from '../index';
import { apiClient as api } from '../apiClient';

/**
 * HTTP implementations of every repository, following docs/API_CONTRACT.md (a PROPOSED contract: no backend exists yet).
 * With no server they reject with a clear ApiRequestError (NETWORK_ERROR); they never fall back to mock data.
 */
export function createHttpRepositories(): Repositories {
  return {
    dashboard: { getStudentHome: () => api.get('/dashboard/student'), getOperations: () => api.get('/dashboard/operations'), getOwner: (f) => api.get('/dashboard/owner', f), getHistory: () => api.get('/activities') },
    student: { getCurrent: () => api.get('/me/student'), examOptions: () => api.get('/lookups/exam-focus'), update: (p) => api.patch('/me/student', p) },
    attendance: { getOverview: () => api.get('/me/attendance') },
    fees: { getAccount: () => api.get('/me/fees'), payDue: (dueId, method, amount) => api.post('/payments', { dueId, method, amount }), getReceipt: (id) => api.get(`/payments/${id}/receipt`) },
    membership: { getDetails: () => api.get('/me/membership') },
    seating: { getOverview: () => api.get('/me/seating'), getSeatMap: (o) => api.get('/seats/map', o), requestSeat: (code, reason) => api.post('/requests', { type: 'SEAT_CHANGE', desiredSeat: code, reason }) },
    requests: { list: () => api.get('/requests', { scope: 'mine' }), get: (id) => api.get(`/requests/${id}`), create: (i) => api.post('/requests', i), cancel: (id) => api.post(`/requests/${id}/cancel`) },
    facilityTickets: { getOverview: () => api.get('/tickets', { scope: 'mine' }), get: (id) => api.get(`/tickets/${id}`), create: (i) => api.post('/tickets', i), addMessage: (id, body) => api.post(`/tickets/${id}/comments`, { body }) },
    staff: {
      listStudents: () => api.get('/students'), getStudentProfile: (id) => api.get(`/students/${id}`), getAdmissionOptions: () => api.get('/admissions/options'), admit: (i) => api.post('/students', i),
      listDues: () => api.get('/invoices', { status: 'open' }), listPayments: () => api.get('/payments'), collectPayment: (i) => api.post('/payments', i),
      listCheckIns: () => api.get('/attendance'), checkIn: (identifier) => api.post('/attendance/check-in', { identifier }),
      listRequests: () => api.get('/requests', { scope: 'branch' }), decideRequest: (id, decision, note) => api.post(`/requests/${id}/decision`, { decision, note }),
      getSeatMap: () => api.get('/seats/map', { scope: 'branch' }), listUnseatedStudents: () => api.get('/students', { seat: 'none' }),
      assignSeat: (code, studentId) => api.put(`/seats/${code}/allocation`, { studentId }), releaseSeat: (code) => api.delete(`/seats/${code}/allocation`), setSeatMaintenance: (code, on) => api.patch(`/seats/${code}`, { maintenance: on }),
      listTickets: () => api.get('/tickets', { scope: 'branch' }), getTicket: (id) => api.get(`/tickets/${id}`), assignTicket: (id, staffId) => api.post(`/tickets/${id}/assignment`, { staffId }),
      setTicketStatus: (id, status, note) => api.patch(`/tickets/${id}`, { status, note }), addTicketComment: (id, body) => api.post(`/tickets/${id}/comments`, { body }),
      listBranchStaff: () => api.get('/staff', { scope: 'branch' }), getProfile: () => api.get('/me/staff'), updateProfile: (p) => api.patch('/me/staff', p), listActivity: () => api.get('/activities'),
    },
    admin: {
      listBranches: () => api.get('/branches'), getBranch: (id) => api.get(`/branches/${id}`), createBranch: (i) => api.post('/branches', i), updateBranch: (id, p) => api.patch(`/branches/${id}`, p),
      listStudents: (f) => api.get('/students', f), getStudent: (id) => api.get(`/students/${id}`), listStaff: () => api.get('/staff'), createStaff: (i) => api.post('/staff', i), updateStaff: (id, p) => api.patch(`/staff/${id}`, p),
      listPlans: () => api.get('/membership-plans'), savePlan: (id, i) => (id ? api.put(`/membership-plans/${id}`, i) : api.post('/membership-plans', i)), renewals: (branchId) => api.get('/reports/renewals', { branchId }),
      finance: (f) => api.get('/reports/finance', f), seatMap: (branchId, room) => api.get('/seats/map', { branchId, room }), capacity: (branchId) => api.get('/reports/capacity', { branchId }), attendance: (f) => api.get('/reports/attendance', f), facility: (branchId) => api.get('/reports/facility', { branchId }),
      getSettings: () => api.get('/settings'), saveSettings: (p) => api.patch('/settings', p), resetDemoData: () => Promise.reject(new Error('Resetting demo data is only available in mock mode.')),
    },
  };
}
