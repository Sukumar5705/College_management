import type { FacilityOverview, TicketDetail } from '../contracts/facility-ticket';
const tickets = [
  { id: 'tk-1042', number: 1042, title: 'AC not working', category: 'cooling', status: 'IN_PROGRESS', location: 'Room A • Seat A-24', reportedLabel: 'Reported 2h ago' },
  { id: 'tk-1045', number: 1045, title: 'Power socket loose', category: 'power', status: 'OPEN', location: 'Room A • Seat A-12', reportedLabel: 'Yesterday, 06:40 PM' },
  { id: 'tk-1038', number: 1038, title: 'Wi-Fi issue', category: 'wifi', status: 'RESOLVED', location: 'Room A', reportedLabel: '04 Oct, 04:30 PM' },
  { id: 'tk-1031', number: 1031, title: 'Cleaning required', category: 'cleaning', status: 'RESOLVED', location: 'Room B', reportedLabel: '28 Sep, 11:20 AM' },
] as const;
export const facilityOverview: FacilityOverview = { zone: 'Central Library Wing • 2nd Floor', open: 2, resolved: 8, tickets: [...tickets] };
export const ticketDetail: TicketDetail = {
  ...tickets[0], categoryLabel: 'Facilities & Environment', submittedAt: '2026-10-06T08:15', priority: 'High',
  description: 'AC is not cooling properly during the morning shift.', attachmentLabel: 'Uploaded Photo • 1.4 MB',
  timeline: [
    { label: 'Submitted', time: '08:15 AM', note: 'Ticket logged automatically via Student App', state: 'done' },
    { label: 'In Progress', time: '10:05 AM', note: 'Technician dispatched to Study Hall A', chip: 'HVAC Field Team deployed', state: 'current' },
    { label: 'Resolved', time: 'Pending', note: 'Requires student cooling confirmation & close-out', state: 'pending' },
  ],
  messages: [{ author: 'Facilities Desk', role: 'ADMIN', time: '10:15 AM • Today', body: '“We have assigned the AC technician (HVAC Team - Rajeev M.). Inspection in progress for Room A split unit.”', footer: 'Lead Technician: Rajeev M. (Badge #408)' }],
};
