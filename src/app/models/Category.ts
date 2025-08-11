import { Department } from './department';

export interface Category {
  id: number;
  name: string;
  departmentId?: number; // pratique côté front
}
