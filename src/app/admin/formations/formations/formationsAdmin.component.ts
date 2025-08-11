import { Component } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { Formation } from '../../../models/formation';
import { Notification, UserService } from '../../../services/user-service.service';
import { FormationService } from '../../../services/formation.service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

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

  hiddenCourseIds: number[] = [];

  operatorFormationCount = 0;
  cadreFormationCount = 0;
  formateurCount = 0;

  isLoadingCourses = false;

  private refreshSubscription!: Subscription;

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
      : this.formationService.getAllFormations();

    source$
      .pipe(finalize(() => (this.isLoadingCourses = false)))
      .subscribe({
        next: (formations) => {
          const sorted = [...formations]
            .filter(f => !this.hiddenCourseIds.includes(f.id!))
            .sort((a, b) => {
              const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
              const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
              return db - da;
            });

          const top3 = sorted.slice(0, 3);

          this.recentCourses = top3.map(f => ({
            ...f,
            progress: 0,                             // <= number, pas string
            formateurName: f.formateurName || 'Formateur inconnu',
            createdAt: f.createdAt || new Date().toISOString()
          }));

          // Charger le progrès global (non bloquant)
          this.recentCourses.forEach((f, index) => {
            if (!f.id) return;
            this.formationService.getGlobalProgress(f.id).subscribe({
              // ❌ avant
              // next: pg => (this.recentCourses[index].progress = String(pg ?? 0)),

              // ✅ après
              next: (pg) => {
                const val = Number(pg ?? 0);
                this.recentCourses[index].progress = Math.max(0, Math.min(100, isFinite(val) ? val : 0));
              },
              error: () => (this.recentCourses[index].progress = 0)
            });
          });

        },
        error: (err) => {
          console.error('Erreur chargement formations', err);
          this.recentCourses = [];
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
}
