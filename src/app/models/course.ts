export interface Course {
  id: number;
  title: string;
  type: string;          // ✅ doit correspondre à ce que tu utilises dans le HTML
  contentUrl: string;
  sectionId?: number;
  sectionTitle?: string;
  visibleByFormateurOnly: boolean; // 👈 Ajoute cette ligne
// ✅ Ajouté
// ✅ utilisé dans le lien [href]
}
