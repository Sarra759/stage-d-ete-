import { Category } from './Category';

export interface Ligne {
  id: number;
  nom: string;
  categoryId?: number; // pratique côté front
}
