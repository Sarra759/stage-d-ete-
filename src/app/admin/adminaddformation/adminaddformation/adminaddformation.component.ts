import { Component } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Categorie, Departement, Formation, UserRole} from "../../../models/formation";
import {User} from "../../../models/user";
import {FormationService} from "../../../services/formation.service";
import {UserService} from "../../../services/user-service.service";
import {Router} from "@angular/router";

@Component({
  selector: 'app-adminaddformation',
  templateUrl: './adminaddformation.component.html',
  styleUrls: ['./adminaddformation.component.css']
})
export class AdminaddformationComponent {
  formationForm!: FormGroup;
  departements = Object.values(Departement);
  categories = Object.values(Categorie);
  userRoles = Object.values(UserRole).filter(role => role === 'Operateur' || role === 'Cadre');

  cadres: User[] = [];
  formateurs: User[] = [];

  constructor(
    private fb: FormBuilder,
    private formationService: FormationService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const currentUserStr = sessionStorage.getItem('userId');
    if (!currentUserStr) {
      alert('❌ Utilisateur non connecté !');
      return;
    }

    this.formationForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      department: [this.departements[0], Validators.required],
      category: [this.categories[0], Validators.required],
      visibleTo: [[] as string[]],
      formateurId: [null, Validators.required],
      ligne: [''],
      imageBase64: ['']
    });

    // Charger initialement les cadres/formateurs du département par défaut
    this.loadTrainersByDepartment(this.departements[0]);

    // Mise à jour des formateurs et validation dynamique de ligne
    this.formationForm.get('department')?.valueChanges.subscribe(dep => {
      this.loadTrainersByDepartment(dep);
      this.updateLigneValidation();
    });

    this.formationForm.get('category')?.valueChanges.subscribe(() => {
      this.updateLigneValidation();
    });
  }

  private loadTrainersByDepartment(dep: string): void {
    this.userService.getTrainersByDepartment(dep).subscribe({
      next: (users) => {
        this.formateurs = users.filter(u => u.role === 'Formateur');
        this.cadres = users.filter(u => u.role === 'Cadre');
        this.formationForm.patchValue({ formateurId: null });
      },
      error: (err) => alert('❌ Erreur lors du chargement des formateurs : ' + err.message)
    });
  }

  shouldShowLigneField(): boolean {
    const dep = this.formationForm.get('department')?.value;
    const cat = this.formationForm.get('category')?.value;
    return dep === 'PRODUCTION' && ['CMS', 'ASSEMBLAGE'].includes(cat?.toUpperCase());
  }

  private updateLigneValidation(): void {
    const ligneControl = this.formationForm.get('ligne');
    if (this.shouldShowLigneField()) {
      ligneControl?.setValidators(Validators.required);
    } else {
      ligneControl?.clearValidators();
      ligneControl?.setValue('');
    }
    ligneControl?.updateValueAndValidity();
  }
  isRoleSelected(role: string): boolean {
    const selectedRoles = this.formationForm.get('visibleTo')?.value as string[];
    return selectedRoles?.includes(role);
  }


  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.formationForm.patchValue({ imageBase64: e.target.result });
      };
      reader.readAsDataURL(file);
    }
  }
  onToggleRole(role: string): void {
    const roles: string[] = this.formationForm.get('visibleTo')?.value || [];

    if (roles.includes(role)) {
      // Supprimer le rôle
      this.formationForm.patchValue({
        visibleTo: roles.filter(r => r !== role)
      });
    } else {
      // Ajouter le rôle
      this.formationForm.patchValue({
        visibleTo: [...roles, role]
      });
    }
  }


  onSubmit(): void {
    if (this.formationForm.invalid) {
      this.formationForm.markAllAsTouched();
      return;
    }

    const formation: Formation = this.formationForm.value;
    formation.createdAt = new Date().toISOString();

    const currentUserId = Number(sessionStorage.getItem('userId'));
    const animateurId = this.formationForm.get('formateurId')?.value;

    this.formationService.createFormation(formation, currentUserId, animateurId).subscribe({
      next: () => {
        alert('✅ Formation créée avec succès !');
        this.router.navigate(['/admin/dashboard']);
      },
      error: err => {
        alert('❌ Erreur lors de la création : ' + err.message);
      }
    });
  }
}
