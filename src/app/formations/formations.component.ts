import { Component } from '@angular/core';
import { Categorie, Departement, Formation } from "../models/formation";
import { FormationService } from "../services/formation.service";

@Component({
  selector: 'app-formations',
  templateUrl: './formations.component.html',
  styleUrls: ['./formations.component.css']
})
export class FormationsComponent {

  formations: Formation[] = [];
  filteredFormations: Formation[] = [];
  lignes: string[] = [];
  selectedLigne: string = '';
  showLigne: boolean = false; // ← à contrôler dynamiquement
  showCategory: boolean = false;

  departements = Object.values(Departement);
  selectedDepartment: string = '';

  categories = Object.values(Categorie);
  selectedCategory: string = '';

  formateurs: string[] = [];
  selectedFormateur: string = '';
  isLoading = false;

  constructor(private formationService: FormationService) {}

  ngOnInit(): void {
    const userRole = sessionStorage.getItem('role');

    if (userRole) {
      this.formationService.getFormationsVisibleTo(userRole).subscribe({
        next: (data) => {
          this.formations = data;
          this.formateurs = [...new Set(data.map(f => f.formateurName).filter(name => name && name !== '—'))];
          this.filteredFormations = data;
        },
        error: (err) => {
          console.error('Erreur de chargement des formations par rôle', err);
        }
      });
    }
  }
  filterFormations(): void {
    if (!this.selectedDepartment) {
      this.filteredFormations = this.formations;
      return;
    }

    this.isLoading = true; // ⏳ démarrer le loader

    this.showCategory = this.selectedDepartment === 'PRODUCTION';
    const isProduction = this.selectedDepartment === 'PRODUCTION';
    const isAssemblageOrCMS = ['ASSEMBLAGE', 'CMS'].includes(this.selectedCategory);
    this.showLigne = isProduction && isAssemblageOrCMS;

    this.formationService
      .searchFormations(
        this.selectedDepartment,
        this.selectedCategory || undefined,
        this.showLigne ? this.selectedLigne.trim() || undefined : undefined
      )
      .subscribe({
        next: (data) => {
          if (this.showLigne && this.selectedDepartment && this.selectedCategory) {
            this.lignes = [...new Set(data.map(f => f.ligne).filter(l => !!l))];
          }
          this.applyFormateurFilter(data);
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur lors de la recherche', err);
          this.filteredFormations = []; // pour effacer d'anciennes données
          this.isLoading = false;
        },
      });
  }



  private applyFormateurFilter(data: Formation[]) {
    let result = data;

    // Filtrer par formateur si sélectionné
    if (this.selectedFormateur) {
      result = result.filter(f => f.formateurName === this.selectedFormateur);
    }

    // Filtrer par ligne si applicable
    if (this.showLigne && this.selectedLigne.trim()) {
      const search = this.selectedLigne.trim().toLowerCase();
      result = result.filter(f => f.ligne?.toLowerCase().includes(search));
    }

    this.filteredFormations = result;
  }


}
