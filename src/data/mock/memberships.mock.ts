import type { MembershipDetails } from '../contracts/membership';
export const membershipDetails: MembershipDetails = {
  current: { id: 'mem-1', planName: 'Monthly AC', status: 'ACTIVE', startDate: '2026-10-01', endDate: '2026-10-28', cycleDays: 28, autoRenew: false,
    duration: 'Monthly', seatType: 'Air Conditioned', seatLocation: 'Hall B • Desk 14', shift: 'Morning', shiftWindow: '06:00 AM – 12:00 PM', zone: 'Zone 02', datesLabel: '01 Oct – 28 Oct' },
  history: [
    { id: 'h2', planName: 'Monthly AC', startDate: '2026-09-01', endDate: '2026-09-30', status: 'EXPIRED' },
    { id: 'h1', planName: 'Monthly AC', startDate: '2026-08-01', endDate: '2026-08-31', status: 'EXPIRED' },
  ],
};
