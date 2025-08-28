import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { UserService } from '../../../services/user-service.service';
import { Department } from '../../../models/department';
import { Category }   from '../../../models/Category';
import { Ligne }      from '../../../models/Ligne';
import { User }       from '../../../models/user';

@Component({
  selector: 'app-edit-formation-modal',
  templateUrl: './edit-formation-modal.component.html',
  styleUrls: ['./edit-formation-modal.component.css']
})
export class EditFormationModalComponent implements OnInit {
  formationForm!: FormGroup;
  formationId!: number;

  departements: Department[] = [];
  categories:  Category[]   = [];
  lines:       Ligne[]      = [];

  selectedLineIds: number[] = [];

  formateurs: User[] = [];
  cadres: User[] = [];

  userRoles: string[] = ['Operateur', 'Cadre'];

  // 👇 Empêche les valueChanges de reset pendant le chargement
  private bootstrapping = true;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    public  router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.formationId = Number(this.route.snapshot.paramMap.get('id'));

    this.formationForm = this.fb.group({
      title:        ['', Validators.required],
      description:  [''],
      departmentId: [null, Validators.required],
      categoryId:   [null],
      lineIds:      [[] as number[]],
      visibleTo:    [[] as string[]],
      imageBase64:  [''],
      formateurId:  [null, Validators.required],
      published:    [false],   // booléen
      status:       ['DRAFT']
    });

    this.userService.getDepartments().subscribe(ds => this.departements = ds);

    // ---- Chargement initial DTO
    this.http.get<any>(`http://localhost:8088/api/formations/dto/${this.formationId}`)
      .subscribe(f => {
        const lineIds = this.extractLineIds(f); // normalise en number[]

        this.formationForm.patchValue({
          title:        f.title ?? '',
          description:  f.description ?? '',
          departmentId: f.departmentId != null ? +f.departmentId : null, // 👈
          categoryId:   f.categoryId  != null ? +f.categoryId  : null,   // 👈
          visibleTo:    f.visibleTo ?? [],
          imageBase64:  f.imageBase64 ?? '',
          formateurId:  f.formateurId != null ? +f.formateurId : null  ,
          published:    f.published ?? false,            // 👈
          status:       f.status ?? 'DRAFT'  // 👈 si utile
        }, { emitEvent: false });

        // 2) Charger dépendances manuellement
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

            // 3) Appliquer la sélection des lignes maintenant que la liste est là
            this.selectedLineIds = lineIds;
            this.formationForm.get('lineIds')!.setValue(lineIds, { emitEvent: false });

            // 4) fin bootstrap
            this.bootstrapping = false;
          });
        } else {
          // pas de catégorie → juste poser la sélection et finir
          this.selectedLineIds = lineIds;
          this.formationForm.get('lineIds')!.setValue(lineIds, { emitEvent: false });
          this.bootstrapping = false;
        }
      });

    // ---- Réactif : department -> cats + trainers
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

    // ---- Réactif : category -> lines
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

  // Supporte plusieurs formes de DTO: lineIds, lines[].id / idLigne / lineId, ou lineId unique
  private extractLineIds(f: any): number[] {
    const raw =
      f?.lineIds ??
      (Array.isArray(f?.lines) ? f.lines.map((x:any) => x?.id ?? x?.idLigne ?? x?.lineId) : []) ??
      (f?.lineId ? [f.lineId] : []);
    return (raw as any[]).map(v => +v).filter(n => !Number.isNaN(n));
  }

  private loadTrainersByDepartment(deptId: number) {
    this.userService.getTrainersByDepartment(deptId).subscribe({
      next: users => { this.formateurs = users || []; },
      error: err => alert('Erreur chargement formateurs : ' + (err?.message || err))
    });
  }

  // --------- Image
  onFileSelected(evt: any): void {
    const file = evt?.target?.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Image too large (max 2MB).'); return; }
    const r = new FileReader();
    r.onload = () => this.formationForm.patchValue({ imageBase64: String(r.result || '') });
    r.readAsDataURL(file);
  }

  // --------- Roles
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

  // --------- Lignes (multi)
  isLineSelected(id: number): boolean {
    const n = +id; // tolère string/number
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

  // --------- Submit
  private toEnumName(s: string): string {
    if (!s) return s;
    const t = s.trim();
    return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); // "operateur" -> "Operateur"
  }

  onSubmit(): void {
    if (this.formationForm.invalid) {
      this.formationForm.markAllAsTouched();
      return;
    }
    const v = this.formationForm.value;

    // dataURL -> base64 pur
    const raw: string | null = v.imageBase64 || null;
    const img = raw ? (raw.includes(',') ? raw.split(',')[1] : raw) : null;

    // ⚠️ DTO que ton endpoint /update/{id} attend
    const dto = {
      title:        v.title,
      description:  v.description,
      departmentId: v.departmentId != null ? +v.departmentId : null,
      categoryId:   v.categoryId  != null ? +v.categoryId  : null,
      lineIds:      (v.lineIds as number[]).map(n => +n),
      visibleTo:    (v.visibleTo || []).map((r: string) => this.toEnumName(r)),
      imageBase64:  img,
      formateurId:  v.formateurId != null ? +v.formateurId : null,
      published:    v.published,
      status:       v.status
    };

    this.http.put(`http://localhost:8088/api/formations/update/${this.formationId}`, dto)
      .subscribe({
        next: () => this.router.navigate(['/admin/my-trainings']),
        error: err => {
          console.error(err);
          const msg = err?.error?.message || err?.message || 'unknown';
          alert('Erreur mise à jour : ' + msg);
        }
      });
  }

}
