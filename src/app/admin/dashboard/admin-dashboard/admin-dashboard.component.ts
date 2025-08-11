import { AfterViewInit, Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { Formation } from 'src/app/models/formation';
import { FormationService } from 'src/app/services/formation.service';
import { UserService, UserInfoDTO, Notification } from 'src/app/services/user-service.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
  providers: [DatePipe]
})
export class AdminDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  displayedColumns: string[] = ['user', 'email', 'role', 'status', 'lastActivity', 'actions'];
  dataSource = new MatTableDataSource<UserInfoDTO>();
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  currentDate: Date = new Date();
  userName = 'Admin';
  userImage = 'assets/images/default-profile.png';

  recentCourses: Formation[] = [];
  allUsers: UserInfoDTO[] = [];
  notifications: Notification[] = [];

  selectedRole: string = '';
  hiddenCourseIds: number[] = [];

  cadreCount = 0;
  operatorFormationCount = 0;
  formationCount = 0;
  operateurCount = 0;
  formateurCount = 0;
  cadreFormationCount = 0;
  cadreAuteurFormationCount = 0;

  isLoadingUsers = false;
  isLoadingCourses = false;

  private refreshSubscription!: Subscription;

  constructor(
    private datePipe: DatePipe,
    private formationService: FormationService,
    private userService: UserService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.userName = sessionStorage.getItem('name') || 'Admin';

    // avatar: rajouter le préfixe si base64 brut
    const storedImage = sessionStorage.getItem('imageBase64');
    if (storedImage) {
      this.userImage = storedImage.startsWith('data:image')
        ? storedImage
        : `data:image/png;base64,${storedImage}`;
    }

    // Lancer rapidement sans bloquer l’affichage
    setTimeout(() => this.loadUsers(), 0);
    setTimeout(() => this.loadFormations(), 0);

    this.loadStats();
    this.loadNotifications();
    this.getFormateurCount();
    this.loadCadreCount();
    this.loadOperateurFormations();
    this.loadFormationsForCadres();
    this.loadCadreAuthoredFormations();

    // refresh toutes les 15s
    this.refreshSubscription = interval(15000).subscribe(() => {
      this.loadUsers();
      this.loadNotifications();
      this.getFormateurCount();
      this.loadCadreCount();
      this.loadOperateurFormations();
      this.loadFormationsForCadres();
      this.loadCadreAuthoredFormations();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) this.refreshSubscription.unsubscribe();
  }

  /* ========== USERS ========== */
  loadUsers(): void {
    this.isLoadingUsers = true;
    const currentUserId = Number(sessionStorage.getItem('userId'));

    this.userService.getAllUsers()
      .pipe(finalize(() => (this.isLoadingUsers = false)))
      .subscribe({
        next: (users) => {
          const cleaned = users
            .filter(u => u.id !== currentUserId)
            .map(u => ({
              ...u,
              imageBase64: u.imageBase64?.startsWith('data:image')
                ? u.imageBase64
                : (u.imageBase64 ? `data:image/png;base64,${u.imageBase64}` : '')
            }));
          this.allUsers = cleaned;
          this.dataSource.data = cleaned;
        },
        error: (err) => console.error('Erreur chargement utilisateurs', err)
      });
  }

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

  filterCoursesByRole(): void {
    if (!this.selectedRole) this.loadFormations();
    else this.loadFormations(this.selectedRole);
  }

  /* ========== STATS ========== */
  loadStats(): void {
    this.formationService.getFormationCount().subscribe({
      next: (c) => (this.formationCount = c ?? 0),
      error: (e) => console.error('Erreur count formations', e)
    });

    this.userService.getOperateurCount().subscribe({
      next: (c) => (this.operateurCount = c ?? 0),
      error: (e) => console.error('Erreur count opérateurs', e)
    });
  }

  getFormateurCount(): void {
    this.http.get<number>('http://localhost:8088/api/auth/count/formateurs').subscribe({
      next: (count) => (this.formateurCount = count ?? 0),
      error: (err) => console.error('Erreur récupération formateurs:', err)
    });
  }

  loadCadreCount(): void {
    this.userService.getCadreCount().subscribe({
      next: (count) => (this.cadreCount = count ?? 0),
      error: (err) => console.error('Erreur chargement cadreCount', err)
    });
  }

  loadOperateurFormations(): void {
    this.formationService.getFormationsByRole('Operateur').subscribe({
      next: (formations) => (this.operatorFormationCount = formations.length),
      error: (err) => console.error('Erreur formations Operateur', err)
    });
  }

  loadFormationsForCadres(): void {
    this.formationService.getFormationsByRole('Cadre').subscribe({
      next: (data) => (this.cadreFormationCount = data.length),
      error: (err) => console.error('Erreur formations Cadre', err)
    });
  }

  loadCadreAuthoredFormations(): void {
    this.formationService.countFormationsCreatedByRole('Cadre').subscribe({
      next: (count) => (this.cadreAuteurFormationCount = count ?? 0),
      error: (err) => console.error('Erreur formations créées par Cadre', err)
    });
  }

  /* ========== NOTIFS ========== */
  loadNotifications(): void {
    const userId = Number(sessionStorage.getItem('userId'));
    if (!userId) return;

    this.userService.getUserNotifications(userId).subscribe({
      next: (data) => {
        this.notifications = data.map(notif => ({
          ...notif,
          avatar: notif.senderImageBase64?.startsWith('data:image')
            ? notif.senderImageBase64
            : (notif.senderImageBase64 ? `data:image/png;base64,${notif.senderImageBase64}` : 'assets/images/default-profile.png'),
          userName: notif.senderName || 'Utilisateur inconnu'
        }));
      },
      error: (err) => console.error('Erreur chargement notifications', err)
    });
  }

  /* ========== UI HELPERS ========== */
  // si tu veux colorer un chip selon le nom de la catégorie (car plus d'enum côté front)
  getCategoryColor(categoryName?: string | null): string {
    const name = (categoryName || '').toLowerCase();
    if (name.includes('web')) return 'bg-primary';
    if (name.includes('logiciel') || name.includes('software')) return 'bg-success';
    if (name.includes('data') || name.includes('ia') || name.includes('ai')) return 'bg-warning';
    return 'bg-secondary';
  }

  /* ========== NAV actions ========== */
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
}
