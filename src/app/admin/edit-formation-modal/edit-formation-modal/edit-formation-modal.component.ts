import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { UserService } from '../../../services/user-service.service';
import { Department } from '../../../models/department';
import { Category }   from '../../../models/Category';
import { Ligne }      from '../../../models/Ligne';
import { User }       from '../../../models/user';
import {ToastrService} from "ngx-toastr";

@Component({
  selector: 'app-edit-formation-modal',
  templateUrl: './edit-formation-modal.component.html',
  styleUrls: ['./edit-formation-modal.component.css']
})
export class EditFormationModalComponent implements OnInit {
  formationForm!: FormGroup;
  formationId!: number;

  departements: Department[] = [];
  categories: Category[] = [];
  lines: Ligne[] = [];

  selectedLineIds: number[] = [];

  formateurs: User[] = [];
  cadres: User[] = [];

  userRoles: string[] = ['Operateur', 'Cadre'];

  currentUserRole: string | null = null;
  currentUserId: number | null = null;

  private bootstrapping = true;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    public router: Router,
    private userService: UserService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.formationId = Number(this.route.snapshot.paramMap.get('id'));
    // ✅ corrige ici : on lit bien "role" et on normalise
    this.currentUserRole = (sessionStorage.getItem('role') || '').toUpperCase();
    this.currentUserId = Number(sessionStorage.getItem('userId'));

    this.formationForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      departmentId: [null, Validators.required],
      categoryId: [null],
      lineIds: [[] as number[]],
      visibleTo: [[] as string[]],
      imageBase64: [''],
      formateurId: [null],
      published: [false]
    });

    if (this.currentUserRole === 'CADRE' || this.currentUserRole === 'FORMATEUR') {
      this.formationForm.patchValue({ formateurId: this.currentUserId });
    }

    if (this.currentUserRole === 'ADMIN') {
      this.formationForm.get('formateurId')!.setValidators([Validators.required]);
    }

    this.userService.getDepartments().subscribe(ds => this.departements = ds);

    this.http.get<any>(`http://localhost:8088/api/formations/dto/${this.formationId}`)
      .subscribe(f => {
        const lineIds = this.extractLineIds(f);

        this.formationForm.patchValue({
          title: f.title ?? '',
          description: f.description ?? '',
          departmentId: f.departmentId != null ? +f.departmentId : null,
          categoryId: f.categoryId != null ? +f.categoryId : null,
          visibleTo: f.visibleTo ?? [],
          imageBase64: f.imageBase64 ?? '',
          formateurId: f.formateurId != null ? +f.formateurId : this.currentUserId,
          published: f.published ?? false
        }, { emitEvent: false });

        const depId = f.departmentId;
        const catId = f.categoryId;

        if (depId) {
          this.userService.getCategoriesByDepartment(depId)
            .subscribe(cs => this.categories = cs);
          this.loadTrainersByDepartment(depId);
        }

        if (catId) {
          this.userService.getLinesByCategory(catId).subscribe(ls => {
            this.lines = ls;
            this.selectedLineIds = lineIds;
            this.formationForm.get('lineIds')!.setValue(lineIds, { emitEvent: false });
            this.bootstrapping = false;
          });
        } else {
          this.selectedLineIds = lineIds;
          this.formationForm.get('lineIds')!.setValue(lineIds, { emitEvent: false });
          this.bootstrapping = false;
        }
      });

    this.formationForm.get('departmentId')!.valueChanges.subscribe((deptId: number | null) => {
      if (this.bootstrapping) return;

      this.categories = [];
      this.lines = [];
      this.selectedLineIds = [];
      this.formationForm.patchValue({ categoryId: null, lineIds: [], formateurId: null });

      if (deptId) {
        this.userService.getCategoriesByDepartment(deptId).subscribe(cs => this.categories = cs);
        this.loadTrainersByDepartment(deptId);
      }
    });

    this.formationForm.get('categoryId')!.valueChanges.subscribe((catId: number | null) => {
      if (this.bootstrapping) return;

      this.lines = [];
      this.selectedLineIds = [];
      this.formationForm.patchValue({ lineIds: [] });

      if (catId) {
        this.userService.getLinesByCategory(catId).subscribe(ls => this.lines = ls);
      }
    });
  }

  private extractLineIds(f: any): number[] {
    const raw =
      f?.lineIds ??
      (Array.isArray(f?.lines) ? f.lines.map((x: any) => x?.id ?? x?.idLigne ?? x?.lineId) : []) ??
      (f?.lineId ? [f.lineId] : []);
    return (raw as any[]).map(v => +v).filter(n => !Number.isNaN(n));
  }

  private loadTrainersByDepartment(deptId: number) {
    this.userService.getTrainersByDepartment(deptId).subscribe({
      next: users => { this.formateurs = users || []; },
      error: err => alert('Erreur chargement formateurs : ' + (err?.message || err))
    });
  }

  onFileSelected(evt: any): void {
    const file = evt?.target?.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Image too large (max 2MB).'); return; }
    const r = new FileReader();
    r.onload = () => this.formationForm.patchValue({ imageBase64: String(r.result || '') });
    r.readAsDataURL(file);
  }

  isRoleSelected(role: string): boolean {
    const current: string[] = this.formationForm.value.visibleTo || [];
    return current.includes(role);
  }

  onToggleRole(role: string, e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    const current: string[] = this.formationForm.value.visibleTo || [];
    const next = checked ? Array.from(new Set([...current, role])) : current.filter(r => r !== role);
    this.formationForm.patchValue({ visibleTo: next });
  }

  isLineSelected(id: number): boolean {
    const n = +id;
    return this.selectedLineIds.some(x => +x === n);
  }

  toggleLine(id: number, e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    const n = +id;
    this.selectedLineIds = checked
      ? Array.from(new Set([...this.selectedLineIds, n]))
      : this.selectedLineIds.filter(x => +x !== n);
    this.formationForm.patchValue({ lineIds: this.selectedLineIds });
  }

  allLinesSelected(): boolean {
    return this.lines.length > 0 && this.selectedLineIds.length === this.lines.length;
  }

  someLinesSelected(): boolean {
    return this.selectedLineIds.length > 0 && !this.allLinesSelected();
  }

  toggleSelectAllLines(e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    this.selectedLineIds = checked ? this.lines.map(l => +l.id) : [];
    this.formationForm.patchValue({ lineIds: this.selectedLineIds });
  }

  private toEnumName(s: string): string {
    if (!s) return s;
    const t = s.trim();
    return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
  }

  onSubmit(): void {
    if (this.formationForm.invalid) {
      this.formationForm.markAllAsTouched();
      return;
    }
    const v = this.formationForm.value;

    const raw: string | null = v.imageBase64 || null;
    const img = raw ? (raw.includes(',') ? raw.split(',')[1] : raw) : null;

    const formateurIdToSend =
      this.currentUserRole === 'ADMIN' ? v.formateurId : this.currentUserId;

    const dto = {
      title: v.title,
      description: v.description,
      departmentId: v.departmentId != null ? +v.departmentId : null,
      categoryId: v.categoryId != null ? +v.categoryId : null,
      lineIds: (v.lineIds as number[]).map(n => +n),
      visibleTo: (v.visibleTo || []).map((r: string) => this.toEnumName(r)),
      imageBase64: img,
      formateurId: formateurIdToSend,
      published: v.published
    };

    this.http.put(`http://localhost:8088/api/formations/update/${this.formationId}`, dto)
      .subscribe({
        next: () => {
          if (v.published) {
            this.toastr.info(
              'Your training has been published successfully.',
              'Training Published'
            );
          } else {
            this.toastr.success(
              'Your training has been saved as a draft.',
              'Draft Saved'
            );
          }
          this.router.navigate(['/admin/my-trainings']);
        },
        error: err => {
          console.error(err);
          const msg = err?.error?.message || err?.message || 'unknown';
          this.toastr.error('Erreur mise à jour : ' + msg, 'Erreur');
        }
      });
  }

}
