export interface User {
  id?: number;
  name?: string;
  email?: string;
  password: string;
  role?: UserRole;
  skills?: string;              // Exemple : "Java, Angular"
  departmentId?: number | null;
  categoryId?: number | null;  // <-- Ajoute ça
  lineId?: number | null;
  imageBase64?: string;
  departments?: { id: number; name: string }[];
  categories?: { id: number; name: string }[];
  lines?: { id: number; nom: string }[];
  displayName?: string;
    // Maintenant typé avec enum
}

export enum UserRole {
  ADMIN = 'ADMIN',
  Formateur = 'Formateur',
  Operateur = 'Operateur',
  Cadre = 'Cadre'
}





