import type { StudentRepository } from '../repositories/student.repository';
import { currentStudent, examOptions } from '../../data/mock/students.mock';
import { respond } from './latency';
let state = { ...currentStudent };
export const studentMockRepository: StudentRepository = {
  getCurrent: () => respond(state), examOptions: () => respond(examOptions, 50),
  update: (patch) => { state = { ...state, ...patch }; return respond(state, 400); },
};
