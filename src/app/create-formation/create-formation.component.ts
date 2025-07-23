import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Formation, Departement, Categorie, UserRole } from 'src/app/models/formation';
import { FormationService } from 'src/app/services/formation.service';
import { Router } from '@angular/router';
import { UserService } from 'src/app/services/user-service.service';
import { User } from 'src/app/models/user';

@Component({
  selector: 'app-create-formation',
  templateUrl: './create-formation.component.html',
  styleUrls: ['./create-formation.component.css']
})
export class CreateFormationComponent implements OnInit {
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
  onToggleRole(role: string, event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const roles = this.formationForm.get('visibleTo')?.value || [];

    if (checkbox.checked) {
      this.formationForm.patchValue({ visibleTo: [...roles, role] });
    } else {
      this.formationForm.patchValue({ visibleTo: roles.filter((r: string) => r !== role) });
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
        this.router.navigate(['/formation']);
      },
      error: err => {
        alert('❌ Erreur lors de la création : ' + err.message);
      }
    });
  }
}
