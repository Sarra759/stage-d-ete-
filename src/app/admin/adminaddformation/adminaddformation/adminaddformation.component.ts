// adminaddformation.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FormationService } from '../../../services/formation.service';
import { UserService } from '../../../services/user-service.service';
import { User, UserRole } from '../../../models/user';
import { Department } from '../../../models/department';
import { Category }   from '../../../models/Category';
import { Ligne }      from '../../../models/Ligne';
import { Formation }  from '../../../models/formation';

@Component({
  selector: 'app-adminaddformation',
  templateUrl: './adminaddformation.component.html',
  styleUrls: ['./adminaddformation.component.css']
})
export class AdminaddformationComponent implements OnInit {
  formationForm!: FormGroup;
  userRoles = Object.values(UserRole).filter(r => r === 'Operateur' || r === 'Cadre');

  departements: Department[] = [];
  categories: Category[] = [];
  lines: Ligne[] = [];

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
    if (!currentUserStr) { alert('❌ Utilisateur non connecté !'); return; }

    this.formationForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      departmentId: [null, Validators.required],
      categoryId: [null],
      lineId: [null],
      visibleTo: [[] as string[]],
      formateurId: [null, Validators.required],
      imageBase64: ['']
    });

    // Charger les départements
    this.userService.getDepartments().subscribe(d => this.departements = d);

    // Sur changement du département
    this.formationForm.get('departmentId')!.valueChanges.subscribe((deptId: number | null) => {
      this.categories = [];
      this.lines = [];
      this.formationForm.patchValue({ categoryId: null, lineId: null, formateurId: null });

      if (deptId) {
        this.userService.getCategoriesByDepartment(deptId).subscribe(cs => this.categories = cs);

        // Charger formateurs + cadres
        this.userService.getTrainersByDepartment(Number(deptId)).subscribe(users => {
          this.formateurs = users.filter(u => u.role === 'Formateur');
          this.cadres = users.filter(u => u.role === 'Cadre');
        });
      }
    });

    // Sur changement de la catégorie
    this.formationForm.get('categoryId')!.valueChanges.subscribe((catId: number | null) => {
      this.lines = [];
      this.formationForm.patchValue({ lineId: null });
      if (catId) this.userService.getLinesByCategory(catId).subscribe(ls => this.lines = ls);
    });
  }

  isRoleSelected(role: string): boolean {
    const selected = this.formationForm.get('visibleTo')?.value as string[];
    return selected?.includes(role);
  }

  onToggleRole(role: string, e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    const list = (this.formationForm.get('visibleTo')?.value as string[]) || [];
    this.formationForm.patchValue({
      visibleTo: checked ? [...list, role] : list.filter(r => r !== role)
    });
  }

  onFileSelected(ev: any): void {
    const file = ev.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => this.formationForm.patchValue({ imageBase64: String(reader.result || '') });
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    if (this.formationForm.invalid) {
      this.formationForm.markAllAsTouched();
      return;
    }

    const v = this.formationForm.value;
    const raw = v.imageBase64 as string;
    const base64 = raw ? (raw.includes(',') ? raw.split(',')[1] : raw) : null;

    const payload: any = {
      title: v.title,
      description: v.description,
      department: v.departmentId ? { id: v.departmentId } : null,
      category: v.categoryId ? { id: v.categoryId } : null,
      line: v.lineId ? { id: v.lineId } : null,
      visibleTo: v.visibleTo,
      imageBase64: base64
    };

    const currentUserId = Number(sessionStorage.getItem('userId'));
    const animateurId = v.formateurId;

    this.formationService.createFormation(payload, currentUserId).subscribe({
      next: () => {
        alert('✅ Formation créée avec succès !');
        this.router.navigate(['/formation']);
      },
      error: err => alert('❌ Erreur lors de la création : ' + (err?.error || err?.message))
    });
  }
}
