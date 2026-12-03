import type { Student, StudentUpdate } from '../../data/contracts/student';
export interface StudentRepository {
  getCurrent(): Promise<Student>;
  examOptions(): Promise<string[]>;
  update(patch: StudentUpdate): Promise<Student>;
}
