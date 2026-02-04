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
import {ToastrService} from "ngx-toastr";

@Component({
  selector: 'app-adminaddformation',
  templateUrl: './adminaddformation.component.html',
  styleUrls: ['./adminaddformation.component.css']
})
export class AdminaddformationComponent implements OnInit {
  formationForm!: FormGroup;
  isSubmitting = false; // 👈 pour le bouton
  userRoles = Object.values(UserRole).filter(r => r === 'Operateur' || r === 'Cadre');
  departements: Department[] = [];
  categories: Category[] = [];
  lines: Ligne[] = [];
  cadres: User[] = [];
  formateurs: User[] = [];
  currentUserRole: string | null = null;

  constructor(
    private fb: FormBuilder,
    private formationService: FormationService,
    private userService: UserService,
    private toastr: ToastrService  ,               // 👈 injecte toastr
    private router: Router
  ) {}
  ngOnInit(): void {
    const currentUserStr = sessionStorage.getItem('userId');
    this.currentUserRole = (sessionStorage.getItem('role') || '').toUpperCase(); // 👈 utiliser "role" et mettre en majuscule

    if (!currentUserStr) {
      alert('❌ Utilisateur non connecté !');
      return;
    }

    this.formationForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      description: [''],
      departmentId: [null, Validators.required],
      categoryId: [null],
      lineIds: [[] as number[]],
      visibleTo: [[] as string[]],
      formateurId: [null],
      imageBase64: [''],
      publishNow: [false]
    });

    // 👉 Si Cadre/Formateur → patch auto
    if (this.currentUserRole === 'CADRE' || this.currentUserRole === 'FORMATEUR') {
      this.formationForm.patchValue({ formateurId: Number(currentUserStr) });
    }

    // 👉 Si Admin → rendre obligatoire
    if (this.currentUserRole === 'ADMIN') {
      this.formationForm.get('formateurId')!.setValidators([Validators.required]);
    }
    // Départements
    this.userService.getDepartments().subscribe(d => this.departements = d);

    // Changement de département
    this.formationForm.get('departmentId')!.valueChanges.subscribe((deptId: number | null) => {
      this.categories = [];
      this.lines = [];
      this.formateurs = [];
      this.cadres = [];
      this.formationForm.patchValue({ categoryId: null, lineIds: [], formateurId: null });

      if (deptId) {
        this.userService.getCategoriesByDepartment(deptId).subscribe(cs => this.categories = cs);
        const currentUserId = Number(sessionStorage.getItem('userId'));

        this.userService.getTrainersByDepartment(Number(deptId)).subscribe(users => {
          this.formateurs = users
            .filter(u => u.role === 'Formateur')
            .map(u => ({
              ...u,
              displayName: u.id === currentUserId ? `${u.name} (Me)` : `${u.name} (Trainer)`
            }));

          this.cadres = users
            .filter(u => u.role === 'Cadre')
            .map(u => ({
              ...u,
              displayName: u.id === currentUserId ? `${u.name} (Me)` : `${u.name} (Manager)`
            }));
        });

      }
    });

    // Changement de catégorie
    this.formationForm.get('categoryId')!.valueChanges.subscribe((catId: number | null) => {
      this.lines = [];
      this.formationForm.patchValue({ lineIds: [] }); // ✅ reset cohérent
      if (catId) this.userService.getLinesByCategory(catId).subscribe(ls => this.lines = ls);
    });
  }

  // ----- VisibleTo -----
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

  // ----- Image -----
  onFileSelected(ev: any): void {
    const file: File | undefined = ev.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () =>
      this.formationForm.patchValue({ imageBase64: String(reader.result || '') });
    reader.readAsDataURL(file);
  }


  // ----- Lignes (multi) -----
  isLineSelected(id: number): boolean {
    const ids = this.formationForm.get('lineIds')!.value as number[];
    return ids?.includes(id);
  }
  toggleLine(id: number, e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    const ids = new Set(this.formationForm.get('lineIds')!.value as number[]);
    checked ? ids.add(id) : ids.delete(id);
    this.formationForm.patchValue({ lineIds: Array.from(ids) });
  }
  allLinesSelected(): boolean {
    const ids = this.formationForm.get('lineIds')!.value as number[];
    return this.lines.length > 0 && ids.length === this.lines.length;
  }
  someLinesSelected(): boolean {
    const ids = this.formationForm.get('lineIds')!.value as number[];
    return ids.length > 0 && ids.length < this.lines.length;
  }
  toggleSelectAllLines(e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    this.formationForm.patchValue({
      lineIds: checked ? this.lines.map(l => l.id) : []
    });
  }

  // ----- Submit -----
  // ----- Submit -----
  onSubmit(): void {
    if (this.formationForm.invalid) {
      this.formationForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const v = this.formationForm.value;
    const raw = v.imageBase64 as string;
    const base64 = raw ? (raw.includes(',') ? raw.split(',')[1] : raw) : null;

    const currentUserId = Number(sessionStorage.getItem('userId'));

    // ⚡ Forcer formateurId si non-admin
    const formateurIdToSend =
      this.currentUserRole === 'ADMIN' ? v.formateurId : currentUserId;

    const payload = {
      title: v.title,
      description: v.description,
      departmentId: v.departmentId,
      categoryId: v.categoryId,
      lineIds: v.lineIds as number[],
      visibleTo: v.visibleTo as string[],
      formateurId: formateurIdToSend,
      imageBase64: base64,
      publishNow: v.publishNow
    };

    this.formationService.createFormation(payload, currentUserId).subscribe({
      next: () => {

        /* 🔥🔥🔥 LOGIQUE SPÉCIALE POUR ADMIN 🔥🔥🔥 */
        if (this.currentUserRole === 'ADMIN') {
          this.toastr.success(
            'Training created successfully.',
            'Success'
          );

        } else {
          /* 🔹 Logique normale Formateur */
          if (v.publishNow) {
            this.toastr.info(
              'Your training has been submitted and is pending administrator approval.',
              'Pending Approval'
            );
          } else {
            this.toastr.success(
              'Your training has been saved as a draft.',
              'Draft Saved'
            );
          }
        }

        this.router.navigate(['/admin/my-trainings']);
      },

      error: err => alert('❌ Erreur : ' + (err?.error || err?.message)),
      complete: () => this.isSubmitting = false
    });
  }


  // ----- Cancel -----
  cancel() {
    this.router.navigate(['/admin/my-trainings']);
  }
}
