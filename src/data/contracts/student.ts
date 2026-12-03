import type { Id, ISODate } from './common';
export interface Student {
  id: Id; fullName: string; firstName: string; phone: string; altPhone?: string; email: string;
  dob: ISODate; gender: 'Male' | 'Female' | 'Other'; address: string; examFocus: string;
  photoUrl?: string; seatCode: string; branchId: Id;
}
export type StudentUpdate = Partial<Pick<Student, 'fullName' | 'email' | 'altPhone' | 'dob' | 'gender' | 'address' | 'examFocus'>>;
