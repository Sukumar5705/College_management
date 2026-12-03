import type { RequestDetail, RequestSummaryItem } from '../contracts/request';
export const requestList: RequestSummaryItem[] = [
  { id: 'req-1042', code: 'REQ-2026-1042', type: 'SEAT_CHANGE', title: 'Seat Change', subtitle: 'Desk relocation inquiry', status: 'PENDING_REVIEW', from: 'Seat A-24', to: 'Seat A-31', tag: 'Hall A', submittedAt: '2026-10-06T09:42', footer: 'Submitted 06 Oct • Desk Hall A' },
  { id: 'req-1031', code: 'REQ-2026-1031', type: 'PAUSE', title: 'Pause Membership', subtitle: '10 days (Exam prep hold)', status: 'APPROVED', from: 'Effective 05 Sep – 15 Sep', tag: '+10d extension', submittedAt: '2026-09-02T10:00', footer: 'Approved 02 Sep • Study leave logged' },
  { id: 'req-1020', code: 'REQ-2026-1020', type: 'VACATE', title: 'Vacate Desk', subtitle: 'Desk release protocol', status: 'APPROVED', from: 'Last day: 31 Aug 2024', tag: 'Locker emptied', submittedAt: '2026-08-28T10:00', footer: 'Approved 28 Aug • Clearance completed' },
  { id: 'req-1011', code: 'REQ-2026-1011', type: 'SHIFT_CHANGE', title: 'Shift Change', subtitle: 'Slot timing adjustment', status: 'REJECTED', from: 'Morning (6 AM)', to: 'Evening (4 PM)', submittedAt: '2026-07-16T10:00', footer: 'Reviewed 18 Jul • Evening slots full' },
];
export const requestDetail: RequestDetail = {
  ...requestList[0], location: 'Study Hall A • Ground Fl', reason: 'Would like a quieter location.', currentSeat: 'A-24', requestedSeat: 'A-31',
  currentZone: 'Row A • Standard Desk', targetZone: 'Quiet Window • Garden View', shiftAllocation: 'Morning (06:00 AM – 12:00 PM)', hallCategory: 'Air-Conditioned Silence Wing',
  timeline: [
    { label: 'Submitted', at: '06 Oct 2026 • 09:42 AM', state: 'done' },
    { label: 'Under Review', at: 'Pending Desk Coordinator Review', state: 'current' },
    { label: 'Decision', at: 'Not yet available', state: 'pending' },
  ],
  audit: [
    { title: 'Request Created & Submitted', time: '09:42 AM', by: 'By Rahul Sharma (Student)', body: 'Initiated seat change inquiry from Seat A-24 to A-31.' },
    { title: 'Assigned to Desk Admin', time: '10:15 AM', by: 'Routed to Study Hall A Manager (V. Deshmukh)', body: 'Review queue position: #03 for Ground Floor Wing.' },
    { title: 'Pending Seat Verification', time: 'Active', by: 'Operations Inspection', body: 'Checking physical availability and electrical sockets of Seat A-31 for Morning Shift.', active: true },
  ],
};
