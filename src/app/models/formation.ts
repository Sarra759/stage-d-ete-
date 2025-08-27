// src/app/models/formation.ts
import { UserRole } from './user';

export interface Formation {
  progress?: number;              // ✅ number (et optionnel)
  id?: number;
  title: string;
  description: string;
  imageBase64: string;
  formateurName: string;

  createdAt?: string;
  formateurId: number;
  formateurImage?: string;

  // ✅ aligne avec le DTO back (mapToDTO renvoie createdById)
  createdById?: number | null;

  departmentId?: number | null;
  departmentName?: string | null;

  categoryId?: number | null;
  categoryName?: string | null;

  lineIds?: number[];
  lineNames?: string[];
  published?: boolean;   // si tu utilises le booléen

  visibleTo?: UserRole[];
  viewsCount?: number;// ou string[]
}
