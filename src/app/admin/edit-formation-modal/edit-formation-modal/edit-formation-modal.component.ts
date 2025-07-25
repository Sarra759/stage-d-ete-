import { Component } from '@angular/core';
import {Categorie, Departement} from 'src/app/models/formation';
import {User, UserRole} from "../../../models/user";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {HttpClient} from "@angular/common/http";
import {ActivatedRoute, Router} from "@angular/router";
import {UserService} from "../../../services/user-service.service";

@Component({
  selector: 'app-edit-formation-modal',
  templateUrl: './edit-formation-modal.component.html',
  styleUrls: ['./edit-formation-modal.component.css']
})
export class EditFormationModalComponent {

  // ─────────── enums → tableaux pour le template
  departements = Object.values(Departement);
  categories   = Object.values(Categorie);
  roles        = Object.values(UserRole);

  /* cadres à proposer dans <select> */
  formateurs: User[] = [];

  form!: FormGroup;
  formationId!: number;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    public router: Router,
    private userService: UserService
  ) {}

  /* ──────────────── INIT ───────────────── */
  ngOnInit(): void {

    /* 1) récupérer l’ID dans l’URL */
    this.formationId = +this.route.snapshot.paramMap.get('id')!;

    /* 2) charger les données de la formation pour pré-remplir le formulaire */
    this.http.get<any>(`http://localhost:8088/api/formations/dto/${this.formationId}`)
      .subscribe(f => {

        /* 3) construire le formGroup */
        this.form = this.fb.group({
          title         : [f.title,        Validators.required],
          description   : [f.description],
          department    : [f.department,   Validators.required],
          category      : [f.category,     Validators.required],
          startDateTime : [f.startDateTime],
          visibleTo     : [f.visibleTo ?? []],
          imageBase64   : [f.imageBase64],
          ligne         : [f.ligne], // ✅ AJOUT ICI
// ✅ AJOUTE CECI !
// ← RÔLES
          formateurId   : [f.formateurId, Validators.required] // ← CADRE
        });

        /* 4) une fois le dép. connu → charger les cadres de ce dép. */
        this.loadCadresByDepartment(f.department);
      });

    /* 5) si l’utilisateur change de département on recharge la liste des cadres */
    this.form?.get('department')?.valueChanges.subscribe(dep => this.loadCadresByDepartment(dep));
  }

  /* ──────────────── cadres selon dép. ─────────────── */
  private loadCadresByDepartment(dep: string) {
    if (!dep) { this.formateurs = []; return; }

    this.userService.getTrainersByDepartment(dep).subscribe({
      next: users => this.formateurs = users,  // 👈 Garde tous les rôles
      error: err => alert('Erreur chargement formateurs : ' + err.message)
    });
  }


  /* ──────────────── SAVE ─────────────── */
  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const payload = { ...this.form.value };

    /* form.startDateTime arrive sous forme yyyy-MM-ddTHH:mm → rien à faire si tu l’acceptes déjà côté back */

    this.http.put(`http://localhost:8088/api/formations/update/${this.formationId}`, payload)
      .subscribe({
        next : () => this.router.navigate(['/admin/dashboard']),
        error: err => alert('Erreur maj : ' + err.message)
      });
  }
  onToggleRole(role: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const currentRoles = this.form.value.visibleTo || [];

    const updatedRoles = checked
      ? [...currentRoles, role]
      : currentRoles.filter((r: string) => r !== role);

    this.form.patchValue({ visibleTo: updatedRoles });
  }

}
