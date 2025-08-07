export enum Departement {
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

export interface Formation {
  progress: string;
  id?: number;
  title: string;
  description: string;
  imageBase64: string;
  formateurName: string;
  department: Departement;  // utilisation de l'enum
  createdAt?: string;
  formateurId: number; // ✅ Ajout ici
  formateurImage?: string;
  createdBy: number; // 👈 AJOUT ICI
// ❗ Tu dois juste AJOUTER cette ligne
  ligne: string; // 👈 nouveau champ requis
  category: Categorie ;
visibleTo?: UserRole[]; // ✅ liste de rôles visibles

}
export enum Categorie {
  DEVELOPPEMENT_WEB = 'DEVELOPPEMENT_WEB',
  GENIE_LOGICIEL = 'GENIE_LOGICIEL',
  RESEAUX = 'RESEAUX',
  BASES_DE_DONNEES = 'BASES_DE_DONNEES',
  SECURITE_INFORMATIQUE = 'SECURITE_INFORMATIQUE',
  CLOUD_COMPUTING = 'CLOUD_COMPUTING',
  SYSTEMES_EMBARQUES = 'SYSTEMES_EMBARQUES',
  DEVOPS = 'DEVOPS',
  IA_ET_DATA = 'IA_ET_DATA',
  CMS = 'CMS',                // ✅ Ajouté ici
  ASSEMBLAGE = 'ASSEMBLAGE',
  AUTRE = 'AUTRE'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  Formateur = 'Formateur',
  Operateur = 'Operateur',
  Cadre = 'Cadre'
}
