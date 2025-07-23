export interface User {
  id?: number;
  name?: string;
  email?: string;
  password: string;
  role?: UserRole;
  skills?: string;              // Exemple : "Java, Angular"
  department?: Department; 
 
  imageBase64?: string;
    // Maintenant typé avec enum
}

export enum UserRole {
  ADMIN = 'ADMIN',
  Formateur = 'Formateur',
  Operateur = 'Operateur',
  Cadre = 'Cadre'
}

export enum Department {
  PRODUCTION = 'PRODUCTION',
  MAINTENANCE = 'MAINTENANCE',
  QUALITY_ASSURANCE = 'QUALITY_ASSURANCE',
  LOGISTICS = 'LOGISTICS',
  WAREHOUSE = 'WAREHOUSE',
  ENGINEERING = 'ENGINEERING',
  HUMAN_RESOURCES = 'HUMAN_RESOURCES',
  TRAINING = 'TRAINING',
  IT_SUPPORT = 'IT_SUPPORT',
  MANAGEMENT = 'MANAGEMENT',
  SAFETY = 'SAFETY',
  R_AND_D = 'R_AND_D',
  SUPPLY_CHAIN = 'SUPPLY_CHAIN'
}




  