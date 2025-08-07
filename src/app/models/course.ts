export interface Course {
  id: number;
  title: string;
  type: string;          // ✅ doit correspondre à ce que tu utilises dans le HTML
  content: string;
  sectionId?: number;
  sectionTitle?: string;
  visibleByFormateurOnly: boolean;
  duration?: number; // <-- Ajoute ceci
// 👈 Ajoute cette ligne
// ✅ Ajouté
// ✅ utilisé dans le lien [href]
}
