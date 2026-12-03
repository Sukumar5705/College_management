import type { FeeAccount } from '../contracts/fee';
export const feeAccount: FeeAccount = {
  outstanding: 2500, dueDate: '2026-10-10', location: 'Hall B-14 • AC', paidThisMonth: 2500, paidOn: '2026-09-03', pendingDues: 2500,
  overdueCycles: 1, lastPaymentRef: 'RCP-89211',
  upcoming: [{ id: 'due-oct', title: 'October Membership', subtitle: 'Monthly AC Plan • Desk Hall B-14', amount: 2500, dueDate: '2026-10-10', status: 'PENDING', cycleStart: '2026-10-10', cycleEnd: '2026-11-09', note: 'Cash / Reception payment recorded at library desk upon verification.' }],
  payments: [
    { id: 'p2', title: 'September Membership Fee', amount: 2500, paidOn: '2026-09-03', method: 'UPI Record', receiptRef: 'RCP-89211', kind: 'bank' },
    { id: 'p1', title: 'August Membership Fee', amount: 2500, paidOn: '2026-08-03', method: 'Desk Cash', receiptRef: 'RCP-78104', kind: 'cash' },
  ],
};
