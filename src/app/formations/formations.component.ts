// formations.component.ts
import { Component, OnInit } from '@angular/core';
import { Formation } from '../models/formation';
import { FormationService } from '../services/formation.service';
import { UserService } from '../services/user-service.service';
import { Department } from '../models/department';
import { Category } from '../models/Category';
import { Ligne } from '../models/Ligne';

@Component({
  selector: 'app-formations',
  templateUrl: './formations.component.html',
  styleUrls: ['./formations.component.css']
})
export class FormationsComponent implements OnInit {
  formations: Formation[] = [];
  filteredFormations: Formation[] = [];

  departments: Department[] = [];
  categories: Category[] = [];
  lines: Ligne[] = [];

  selectedDepartmentId: number | null = null;
  selectedCategoryId: number | null = null;
  selectedLineId: number | null = null;

  showCategory = false;
  showLigne = false;

  formateurs: string[] = [];
  selectedFormateur = '';
  isLoading = false;
  role = (sessionStorage.getItem('role') || 'Operateur').toUpperCase();

  constructor(
    private formationService: FormationService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    // Récupère les formations visibles pour le rôle courant
    const role = sessionStorage.getItem('role'); if (this.role) {
      this.formationService.getFormationsVisibleTo(this.role).subscribe({
        next: data => {
          this.formations = data;
          this.filteredFormations = data;
          this.formateurs = [...new Set(
            data.map(f => f.formateurName).filter(n => n && n !== '—')
          )] as string[];
        },
        error: err => console.error('Erreur chargement formations', err)
      });
    }

    // Charge les départements (pour les filtres)
    this.userService.getDepartments().subscribe({
      next: d => this.departments = d,
      error: err => console.error('Erreur départements', err)
    });
  }

  onDepartmentChange(): void {
    this.categories = [];
    this.lines = [];
    this.selectedCategoryId = null;
    this.selectedLineId = null;

    this.showCategory = false;
    this.showLigne = false;

    if (!this.selectedDepartmentId) {
      this.filteredFormations = this.formations;
      return;
    }

    // charge les catégories du département
    this.userService.getCategoriesByDepartment(this.selectedDepartmentId).subscribe({
      next: cs => {
        this.categories = cs;
        this.showCategory = this.categories.length > 0;
        this.applySearch(); // filtrer déjà par dept
      },
      error: err => console.error('Erreur catégories', err)
    });
  }

  onCategoryChange(): void {
    this.lines = [];
    this.selectedLineId = null;
    this.showLigne = false;

    if (!this.selectedDepartmentId || !this.selectedCategoryId) {
      this.applySearch();
      return;
    }

    // charge les lignes de la catégorie
    this.userService.getLinesByCategory(this.selectedCategoryId).subscribe({
      next: ls => {
        this.lines = ls;
        this.showLigne = this.lines.length > 0;
        this.applySearch();
      },
      error: err => console.error('Erreur lignes', err)
    });
  }

  onLineChange(): void {
    this.applySearch();
  }

  private applySearch(): void {
    if (!this.selectedDepartmentId) {
      this.filteredFormations = this.formations;
      return;
    }

    this.isLoading = true;

    this.formationService
      .searchFormations(this.selectedDepartmentId, this.selectedCategoryId ?? undefined, this.selectedLineId ?? undefined     , this.role                           // 👈 IMPORTANT
  )
      .subscribe({
        next: data => {
          // filtre par formateur si sélectionné
          this.filteredFormations = this.selectedFormateur
            ? data.filter(f => f.formateurName === this.selectedFormateur)
            : data;
          this.isLoading = false;
        },
        error: err => {
          console.error('Erreur recherche', err);
          this.filteredFormations = [];
          this.isLoading = false;
        }
      });
  }
  imgSrc(b64?: string | null): string {
    if (!b64) return 'assets/img/formation.jpg';
    const v = b64.trim();
    if (!v) return 'assets/img/formation.jpg';
    return v.startsWith('data:image') ? v : 'data:image/png;base64,' + v;
  }
  // Affichage lisible des lignes
  lineText(f: Formation): string {
    return f.lineNames?.join(', ') ?? '—';
  }
}
