import type { Student } from '../../data/contracts/student';
import type { StaffStudent } from '../../data/contracts/staff';
import { examOptions } from '../../data/mock/seed';
import type { StudentRepository } from '../repositories/student.repository';
import { session } from '../session';
import { call } from './latency';
import { getStudent, updateStudent } from './domain';

const toStudent = (s: StaffStudent): Student => ({ id: s.id, fullName: s.fullName, firstName: s.fullName.split(' ')[0], phone: s.phone, altPhone: s.altPhone, email: s.email, dob: s.dob ?? '', gender: s.gender ?? 'Other', address: s.address ?? '', examFocus: s.examFocus ?? examOptions[0], seatCode: s.seatCode ?? '—', branchId: s.branchId });
export const studentMockRepository: StudentRepository = {
  getCurrent: () => call(() => toStudent(getStudent(session.studentId)), 150),
  examOptions: () => call(() => examOptions, 50),
  update: (patch) => call(() => toStudent(updateStudent(session.studentId, patch)), 400),
};
