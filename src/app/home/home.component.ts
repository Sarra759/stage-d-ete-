// home.component.ts
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Formation } from '../models/formation';
import { FormationService } from '../services/formation.service';

declare const $: any;
declare const WOW: any;

type Option = { id: number; name: string };

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit {
  formations: Formation[] = [];
  filteredFormations: Formation[] = [];
      // durée de l’animation (ici 0.8s)

  // ▼ plus d’enums — options calculées depuis les DTO
  departments: Option[] = [];
  categories: Option[] = [];

  selectedDepartmentId: number | null = null;
  selectedCategoryId: number | null = null;

  formateurs: string[] = [];
  selectedFormateur = '';

  constructor(private formationService: FormationService) {}

  ngOnInit(): void {
    const userRole = sessionStorage.getItem('role');
    if (!userRole) return;

    this.formationService.getFormationsVisibleTo(userRole).subscribe({
      next: (data) => {
        this.formations = data ?? [];
        this.filteredFormations = this.formations;

        // options formateur
        this.formateurs = [...new Set(
          this.formations
            .map(f => f.formateurName)
            .filter(name => !!name && name !== '—')
        )];

        // options départements (uniques, non nuls)
        this.departments = this.uniqueOptions(
          this.formations
            .filter(f => f.departmentId != null && !!f.departmentName)
            .map(f => ({ id: f.departmentId as number, name: f.departmentName as string }))
        );
      },
      error: (err) => console.error('Erreur chargement formations par rôle', err),
    });
  }

  ngAfterViewInit(): void {
    new WOW().init();
    $('.header-carousel').owlCarousel({
      autoplay: true,
      autoplayTimeout: 3000,   // ⏱ temps avant de changer de slide
      autoplaySpeed: 800,      // ⏱ vitesse de transition
      smartSpeed: 1000,
      items: 1,
      dots: true,
      loop: true,
      nav: true,
      navText: [
        '<i class="fa fa-angle-left"></i>',
        '<i class="fa fa-angle-right"></i>'
      ]
    });
  }


  /* ========== UI handlers ========== */

  onDepartmentChange(): void {
    // reset catégorie si departement change
    this.selectedCategoryId = null;

    // reconstruit les catégories disponibles pour ce département
    if (this.selectedDepartmentId != null) {
      const cat = this.formations
        .filter(f => f.departmentId === this.selectedDepartmentId)
        .filter(f => f.categoryId != null && !!f.categoryName)
        .map(f => ({ id: f.categoryId as number, name: f.categoryName as string }));

      this.categories = this.uniqueOptions(cat);
    } else {
      this.categories = [];
    }

    this.filterFormations();
  }

  onCategoryChange(): void {
    this.filterFormations();
  }

  onFormateurChange(): void {
    this.filterFormations();
  }

  /* ========== Filtering logic (client-side) ========== */

  private filterFormations(): void {
    let result = [...this.formations];

    if (this.selectedDepartmentId != null) {
      result = result.filter(f => f.departmentId === this.selectedDepartmentId);
    }
    if (this.selectedCategoryId != null) {
      result = result.filter(f => f.categoryId === this.selectedCategoryId);
    }
    if (this.selectedFormateur) {
      result = result.filter(f => f.formateurName === this.selectedFormateur);
    }

    this.filteredFormations = result;
  }

  /* ========== helpers ========== */

  private uniqueOptions(list: Option[]): Option[] {
    const seen = new Set<number>();
    const out: Option[] = [];
    for (const o of list) {
      if (!seen.has(o.id)) {
        seen.add(o.id);
        out.push(o);
      }
    }
    return out.sort((a,b) => a.name.localeCompare(b.name));
  }
}
