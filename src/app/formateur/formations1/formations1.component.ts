import { Component } from '@angular/core';
import {Categorie, Departement, Formation} from "../../models/formation";
import {Subject} from "rxjs";
import {FormationService} from "../../services/formation.service";
import {debounceTime, switchMap} from "rxjs/operators";

@Component({
  selector: 'app-formations1',
  templateUrl: './formations1.component.html',
  styleUrls: ['./formations1.component.css']
})
export class Formations1Component {


  formations: Formation[] = [];
  filteredFormations: Formation[] = [];
  lignes: string[] = [];
  selectedLigne: string = '';
  showLigne: boolean = false;
  showCategory: boolean = false;

  departements = Object.values(Departement);
  selectedDepartment: string = '';

  categories = Object.values(Categorie);
  selectedCategory: string = '';

  formateurs: string[] = [];
  selectedFormateur: string = '';
  isLoading = false;
  private filterSubject = new Subject<void>();  // Utilisé pour déclencher le filtrage

  constructor(private formationService: FormationService) {
  }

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

    // Utilisation de debounceTime pour gérer les appels API après un délai
    this.filterSubject.pipe(
      debounceTime(300),  // Attendre 300ms après le dernier changement
      switchMap(() => this.formationService.searchFormations(
        this.selectedDepartment,
        this.selectedCategory || undefined,
        this.showLigne ? this.selectedLigne.trim() || undefined : undefined
      ))
    ).subscribe({
      next: (data) => {
        if (this.showLigne && this.selectedDepartment && this.selectedCategory) {
          this.lignes = [...new Set(data.map(f => f.ligne).filter(l => !!l))];
        }
        this.applyFormateurFilter(data);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors de la recherche', err);
        this.filteredFormations = [];
        this.isLoading = false;
      }
    });
  }

  filterFormations(): void {
    if (!this.selectedDepartment) {
      this.filteredFormations = this.formations;
      return;
    }

    this.isLoading = true;
    this.showCategory = this.selectedDepartment === 'PRODUCTION';
    const isProduction = this.selectedDepartment === 'PRODUCTION';
    const isAssemblageOrCMS = ['ASSEMBLAGE', 'CMS'].includes(this.selectedCategory);
    this.showLigne = isProduction && isAssemblageOrCMS;

    // Déclenche le filtrage après un délai (debounce)
    this.filterSubject.next();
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
