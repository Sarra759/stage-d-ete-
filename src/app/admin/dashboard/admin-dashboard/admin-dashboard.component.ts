import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import { DatePipe } from '@angular/common';
import {Categorie, Formation} from 'src/app/models/formation';
import { FormationService } from 'src/app/services/formation.service';
import { UserService ,UserInfoDTO,Notification} from 'src/app/services/user-service.service';
import {count, interval, Subscription} from "rxjs";
import {Router} from "@angular/router";
import {HttpClient} from "@angular/common/http"; // 👈 À ajouter
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";


@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
  providers: [DatePipe]
})
export class AdminDashboardComponent implements  OnInit, AfterViewInit{

  displayedColumns: string[] = ['user', 'email', 'role', 'status', 'lastActivity', 'actions'];
  dataSource = new MatTableDataSource<UserInfoDTO>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  currentDate: Date = new Date();
  userName: string = 'Admin';
  userImage: string = 'assets/images/default-profile.png';
  recentCourses: Formation[] = [];
  allUsers: UserInfoDTO[] = []; // 👈
  notifications: Notification[] = [];
  selectedRole: string = '';
  hiddenCourseIds: number[] = [];
  cadreCount: number = 0;
  operatorFormationCount: number = 0;
  formationCount: number = 0;         // 👈 Ajouté
  operateurCount: number = 0;         // 👈 Ajouté
  private refreshSubscription!: Subscription;
  isLoadingUsers: boolean = false;
  isLoadingCourses: boolean = false;
  formateurCount: number = 0;
  cadreFormationCount: number = 0;
  cadreAuteurFormationCount: number = 0;

  constructor(private datePipe: DatePipe,private formationService: FormationService,    private userService: UserService ,private router: Router ,private http: HttpClient// 👈 Injecte ici
              // 👈 Injecte UserService

  ) {}

  ngOnInit(): void {
    this.userName = sessionStorage.getItem('name') || 'Admin';
    this.userImage = sessionStorage.getItem('imageBase64') || 'assets/images/default-profile.png';

    // 🔁 Lance sans bloquer
    setTimeout(() => this.loadUsers(), 0);        // 🔥 lance immédiatement après affichage
    setTimeout(() => this.loadFormations(), 0);   // 🔥 idem

    this.loadStats();
    this.loadNotifications();
    this.getFormateurCount();
    this.loadCadreCount();
    this.loadOperateurFormations();
    this.loadFormationsForCadres();
    this.loadCadreAuthoredFormations();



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

  loadUsers(): void {
    this.isLoadingUsers = true;
    const currentUserId = Number(sessionStorage.getItem("userId"));

    this.userService.getAllUsers().subscribe(users => {
      const cleanedUsers = users
        .filter(user => user.id !== currentUserId)
        .map(user => ({
          ...user,
          imageBase64: user.imageBase64?.startsWith('data:image')
            ? user.imageBase64
            : (user.imageBase64 ? `data:image/png;base64,${user.imageBase64}` : '')
        }));

      this.allUsers = cleanedUsers;
      this.dataSource.data = cleanedUsers;
      this.isLoadingUsers = false;
    });
  }





  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }
  loadFormations(role?: string): void {
    this.isLoadingCourses = true;

    const source$ = role
      ? this.formationService.getFormationsByRole(role)
      : this.formationService.getAllFormations();

    source$.subscribe((formations) => {
      const top3 = formations
        .filter(f => !this.hiddenCourseIds.includes(f.id!)) // ⛔ ignorer les formations masquées


    .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
        .slice(0, 3);

      // ✅ Pré-remplit avec progress = '0' et cast
      this.recentCourses = top3.map(f => ({
        ...f,
        progress: '0', // 👈 string pour compatibilité
        formateurName: f.formateurName || 'Formateur inconnu',
        createdAt: f.createdAt || new Date().toISOString() // 👈 cast en string ISO
      })) as Formation[]; // 👈 cast final pour respecter le type Formation[]

      // ✅ Charge les progress sans bloquer l'affichage
      top3.forEach((f, index) => {
        this.formationService.getGlobalProgress(f.id!).subscribe(globalProgress => {
          this.recentCourses[index].progress = String(globalProgress ?? 0);
        });
      });

      this.isLoadingCourses = false;
    });
  }




  loadStats(): void {
    this.formationService.getFormationCount().subscribe(count => {
      this.formationCount = count;
    });

    this.userService.getOperateurCount().subscribe(count => {
      this.operateurCount = count;
    });
  }

  getCategoryIcon(category: Categorie): string {
    switch (category) {
      case Categorie.DEVELOPPEMENT_WEB: return 'bg-primary';
      case Categorie.GENIE_LOGICIEL: return 'bg-success';
      case Categorie.IA_ET_DATA: return 'bg-warning';
      default: return 'bg-secondary';
    }
  }loadNotifications(): void {
    const userId = Number(sessionStorage.getItem('userId'));
    console.log('USER ID:', userId); // 🔍

    if (userId) {
      this.userService.getUserNotifications(userId).subscribe(data => {
        console.log('🔔 Notifications reçues:', data); // 🔍
        this.notifications = data.map(notif => ({
          ...notif,
          avatar: notif.senderImageBase64?.startsWith('data:image')
            ? notif.senderImageBase64
            : notif.senderImageBase64
              ? `data:image/png;base64,${notif.senderImageBase64}`
              : 'assets/images/default-profile.png',
          userName: notif.senderName || 'Utilisateur inconnu'
        }));
      });
    }
  }
  filterCoursesByRole(): void {
    if (!this.selectedRole) {
      this.loadFormations();
    } else {
      this.loadFormations(this.selectedRole);
    }
  }

  goToCreateFormation(): void {
    this.router.navigate(['/admin/create-formation']); // ou '/admin/create-formation' selon ta route
  }


  editFormation(id?: number): void {
    if (!id) return;
    this.router.navigate(['/admin/edit-formation', id]);
  }

  deleteFormation(id?: number): void {
    if (!id) return;
    if (confirm('Voulez-vous masquer cette formation de l’interface ?')) {
      this.hiddenCourseIds.push(id);      // 👈 On cache localement
      this.loadFormations();              // 👈 Recharge la liste visible
    }
  }

  goToDetails(id?: number): void {
    if (id) this.router.navigate(['/admin/formation', id]);
  }
  getFormateurCount(): void {
    this.http.get<number>('http://localhost:8088/api/auth/count/formateurs')
      .subscribe({
        next: (count) => this.formateurCount = count,
        error: (err) => console.error('Erreur récupération formateurs:', err)
      });
  }
  goToOperateurList(): void {
    this.router.navigate(['/admin/operateurs']);
  }

  loadCadreCount() {
    this.userService.getCadreCount().subscribe({
      next: (count) => {
        this.cadreCount = count;
      },
      error: err => console.error('Erreur chargement cadreCount', err)
    });
  }
  loadOperateurFormations() {
    this.formationService.getFormationsByRole('Operateur').subscribe({
      next: (formations) => {
        this.operatorFormationCount = formations.length;
      },
      error: (err) => {
        console.error('❌ Erreur récupération formations opérateurs', err);
      }
    });
  }

  loadFormationsForCadres() {
    this.formationService.getFormationsByRole('Cadre').subscribe({
      next: (data) => this.cadreFormationCount = data.length,
      error: (err) => console.error('Erreur formations visibles Cadre', err)
    });
  }

  loadCadreAuthoredFormations() {
    this.formationService.countFormationsCreatedByRole('Cadre').subscribe({
      next: (count) => this.cadreAuteurFormationCount = count,
      error: (err) => console.error('Erreur formations créées par Cadre', err)
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;

  }


}

