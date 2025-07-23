import {FormationService} from "../services/formation.service";

declare var $: any;
declare var WOW: any;

import { Component, AfterViewInit } from '@angular/core';
import {Categorie, Departement, Formation} from "../models/formation";

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements AfterViewInit {

  formations: Formation[] = [];
  filteredFormations: Formation[] = [];

  departements = Object.values(Departement);
  selectedDepartment: string = '';

  categories = Object.values(Categorie);
  selectedCategory: string = '';

  formateurs: string[] = [];
  selectedFormateur: string = '';
  constructor(private formationService: FormationService) {}

  ngAfterViewInit(): void {
    new WOW().init(); // ✅ animations

    $('.header-carousel').owlCarousel({
      autoplay: true,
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

}
