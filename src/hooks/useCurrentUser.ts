import { repositories } from '../services';
import { useAsync } from './useAsync';
export const useCurrentStudent = () => useAsync(() => repositories.student.getCurrent());
