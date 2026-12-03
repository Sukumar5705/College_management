import type { Student } from '../contracts/student';
export const currentStudent: Student = {
  id: 'stu-001', fullName: 'Rahul Sharma', firstName: 'Rahul', phone: '+91 98765 43242', altPhone: '+91 94220 18293',
  email: 'rahul@example.com', dob: '2003-08-12', gender: 'Male', address: 'Flat 402, Shivneri Residency, Pune, Maharashtra 411041',
  examFocus: 'UPSC Civil Services (IAS/IPS)', seatCode: 'A-24', branchId: 'br-main',
};
export const examOptions = ['UPSC Civil Services (IAS/IPS)', 'MPSC', 'JEE / NEET', 'Banking & SSC', 'CA / CS', 'Other'];
