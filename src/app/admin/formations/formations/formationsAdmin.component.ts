import { Component } from '@angular/core';
import {interval, Subscription} from "rxjs";
import { Formation} from "../../../models/formation";
import {Notification, UserService} from "../../../services/user-service.service";
import {FormationService} from "../../../services/formation.service";
import {Router} from "@angular/router";
import {HttpClient} from "@angular/common/http";

@Component({
  selector: 'app-formations',
  templateUrl: './formationsAdmin.component.html',
  styleUrls: ['./formationsAdmin.component.css']
})
export class FormationsAdminComponent {
  currentDate: Date = new Date();
  userName: string = 'Admin';
  userImage: string = 'assets/images/default-profile.png';
  recentCourses: Formation[] = [];
  notifications: Notification[] = [];
  selectedRole: string = '';
  hiddenCourseIds: number[] = [];
  operatorFormationCount: number = 0;
  // 👈 Ajouté
  private refreshSubscription!: Subscription;
  isLoadingCourses: boolean = false;
  formateurCount: number = 0;
  cadreFormationCount: number = 0;

  constructor(private formationService: FormationService,    private userService: UserService ,private router: Router ,private http: HttpClient// 👈 Injecte ici
              // 👈 Injecte UserService

  ) {}

  ngOnInit(): void {
    this.userName = sessionStorage.getItem('name') || 'Admin';
    this.userImage = sessionStorage.getItem('imageBase64') || 'assets/images/default-profile.png';

    // 🔁 Lance sans bloquer
    setTimeout(() => this.loadFormations(), 0);   // 🔥 idem

    this.getFormateurCount();
    this.loadOperateurFormations();
    this.loadFormationsForCadres();



    this.refreshSubscription = interval(15000).subscribe(() => {
      this.getFormateurCount();
      this.loadOperateurFormations();
      this.loadFormationsForCadres();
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




}


