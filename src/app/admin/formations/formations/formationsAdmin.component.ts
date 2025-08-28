import { Component } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { Formation } from '../../../models/formation';
import { Notification, UserService } from '../../../services/user-service.service';
import {FormationService, FormationView} from '../../../services/formation.service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import {Department} from "../../../models/department";
import {Category} from "../../../models/Category";
import {Ligne} from "../../../models/Ligne";

type RoleString = 'Operateur' | 'Cadre' | 'Formateur' | 'ADMIN' | '';

@Component({
  selector: 'app-formations',
  templateUrl: './formationsAdmin.component.html',
  styleUrls: ['./formationsAdmin.component.css']
})
export class FormationsAdminComponent {
  currentDate: Date = new Date();
  userName = 'Admin';
  userImage = 'assets/images/default-profile.png';
  recentCourses: Formation[] = [];
  notifications: Notification[] = [];
  selectedRole: RoleString = '';
  viewsOpen = false; // contrôle offcanvas
  views: FormationView[] = [];
  hiddenCourseIds: number[] = [];

  operatorFormationCount = 0;
  cadreFormationCount = 0;
  formateurCount = 0;

  isLoadingCourses = false;

  private refreshSubscription!: Subscription;
  formations: Formation[] = [];
  filteredFormations: Formation[] = [];
  myFormations: Formation[] = [];
  otherFormations: Formation[] = [];
  chatbotOpen = false;          // état ouverture
  chatbotMessages: { from: 'user' | 'ia', text: string }[] = [];
  chatbotFormations: any[] = []; // liste récupérée de /chatbot/start
  selectedFormationId: number | null = null;
  userInput: string = '';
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
    private userService: UserService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.userName = sessionStorage.getItem('name') || 'Admin';

    // avatar: si base64 sans préfixe, on le rajoute
    const storedImage = sessionStorage.getItem('imageBase64');
    if (storedImage) {
      this.userImage = storedImage.startsWith('data:image')
        ? storedImage
        : `data:image/png;base64,${storedImage}`;
    }

    // chargement initial
   this.loadFormations();
    this.getFormateurCount();
    this.loadOperateurFormations();
    this.loadFormationsForCadres();
    // Charge les départements (pour les filtres)
    this.userService.getDepartments().subscribe({
      next: d => this.departments = d,
      error: err => console.error('Erreur départements', err)
    });
    // refresh périodique (15s)

  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) this.refreshSubscription.unsubscribe();
  }

  // --------- Chargement formations récentes (Top 3) ----------

  /* ========== FORMATIONS (TOP 3) ========== */
  loadFormations(role?: string): void {
    this.isLoadingCourses = true;

    const source$ = role
      ? this.formationService.getFormationsByRole(role)
      : this.formationService.getPublishedFormations();

    source$
      .pipe(finalize(() => (this.isLoadingCourses = false)))
      .subscribe({
        next: (formations) => {
          // 🔹 Étape 1 : stocker toutes les formations
          this.formations = formations;
          this.filteredFormations = [...formations];

          // 🔹 Étape 2 : calculer le top 3
          const sorted = [...formations]
            .filter(f => !this.hiddenCourseIds.includes(f.id!))
            .sort((a, b) => {
              const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
              const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
              return db - da;
            });

          this.recentCourses = sorted.slice(0, 3).map(f => ({
            ...f,
            progress: 0,
            viewsCount: 0,   // 👈 initialisé
            formateurName: f.formateurName || 'Formateur inconnu',
            createdAt: f.createdAt || new Date().toISOString()
          }));

          // === 🔹 Charger le progrès et vues pour RECENT COURSES ===
          this.recentCourses.forEach((f, index) => {
            if (!f.id) return;
            this.formationService.getGlobalProgress(f.id).subscribe({
              next: (pg) => this.recentCourses[index].progress = pg ?? 0,
              error: () => this.recentCourses[index].progress = 0
            });
            this.formationService.getFormationViewsCount(f.id).subscribe({
              next: (count) => this.recentCourses[index].viewsCount = count ?? 0,
              error: () => this.recentCourses[index].viewsCount = 0
            });
          });

          // === 🔹 Charger le progrès et vues pour TOUTES LES FORMATIONS ===
          this.filteredFormations.forEach((f, index) => {
            if (!f.id) return;
            this.formationService.getGlobalProgress(f.id).subscribe({
              next: (pg) => this.filteredFormations[index].progress = pg ?? 0,
              error: () => this.filteredFormations[index].progress = 0
            });
            this.formationService.getFormationViewsCount(f.id).subscribe({
              next: (count) => this.filteredFormations[index].viewsCount = count ?? 0,
              error: () => this.filteredFormations[index].viewsCount = 0
            });
          });
        },
        error: (err) => {
          console.error('Erreur chargement formations', err);
          this.recentCourses = [];
          this.filteredFormations = [];
        }
      });
  }


  // --------- Filtres ---------
  filterCoursesByRole(): void {
    if (!this.selectedRole) this.loadFormations();
    else this.loadFormations(this.selectedRole);
  }

  // --------- Actions NAV ---------
  goToCreateFormation(): void {
    this.router.navigate(['/admin/create-formation']);
  }

  editFormation(id?: number): void {
    if (id) this.router.navigate(['/admin/edit-formation', id]);
  }

  deleteFormation(id?: number): void {
    if (!id) return;
    if (confirm('Voulez-vous masquer cette formation de l’interface ?')) {
      this.hiddenCourseIds.push(id);
      this.loadFormations(this.selectedRole || undefined);
    }
  }

  goToDetails(id?: number): void {
    if (id) this.router.navigate(['/admin/formation', id]);
  }

  goToOperateurList(): void {
    this.router.navigate(['/admin/operateurs']);
  }

  // --------- KPIs / Stats ---------
  getFormateurCount(): void {
    this.http
      .get<number>('http://localhost:8088/api/auth/count/formateurs')
      .subscribe({
        next: (count) => (this.formateurCount = count ?? 0),
        error: (err) => console.error('Erreur récupération formateurs:', err)
      });
  }

  loadOperateurFormations(): void {
    this.formationService.getFormationsByRole('Operateur').subscribe({
      next: (formations) => (this.operatorFormationCount = formations.length),
      error: (err) => console.error('❌ Erreur récup formations opérateurs', err)
    });
  }
  loadFormationsForCadres(): void {
    this.formationService.getFormationsByRole('Cadre').subscribe({
      next: (data) => (this.cadreFormationCount = data.length),
      error: (err) => console.error('Erreur formations visibles Cadre', err)
    });
  }
  openViews(formationId?: number) {
    if (!formationId) return;
    this.formationService.getFormationViews(formationId).subscribe({
      next: (data: FormationView[]) => {    // ✅ data typé FormationView[]
        this.views = data;
        this.viewsOpen = true;
      },
      error: (err) => console.error("❌ Erreur chargement vues", err)
    });
  }

  closeViews() {
    this.viewsOpen = false;
    this.views = [];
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
      .searchFormations(
        this.selectedDepartmentId,
        this.selectedCategoryId ?? undefined,
        this.selectedLineId ?? undefined,
        this.role // 👈 IMPORTANT
      )
      .subscribe({
        next: data => {
          const currentUserId = Number(sessionStorage.getItem('userId'));

          const filtered = this.selectedFormateur
            ? data.filter(f => f.formateurName === this.selectedFormateur)
            : data;

          // ✅ séparer mes formations et les autres
          this.myFormations = filtered.filter(f => f.createdById === currentUserId);
          this.otherFormations = filtered.filter(f => f.createdById !== currentUserId);

          // ✅ c’est ce tableau qui s’affiche dans le HTML
          this.filteredFormations = filtered;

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
