import { Component, OnInit } from '@angular/core';
import { UserService, UserInfoDTO, RegisterUserPayload } from '../../services/user-service.service';
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import Swal from "sweetalert2";

type OperatorRow = Omit<UserInfoDTO, 'active' | 'lastSeen'> & {
  departments: string[];
  categories: string[];
  lignes: string[];
  plainPassword?: string | null;
};

@Component({
  selector: 'app-operateurslist',
  templateUrl: './operateurslist.component.html',
  styleUrls: ['./operateurslist.component.css']
})
export class OperateurslistComponent implements OnInit {

  // --- LISTE ---
  loading = false;
  error = '';
  operators: OperatorRow[] = [];
  displayedColumns = ['avatar', 'name', 'email', 'password', 'departments', 'categories', 'lignes', 'actions'];

  // --- FORM ---
  signupForm!: FormGroup;
  showForm = false; // 👈 toggle formulaire
  departments: any[] = [];
  categories: any[] = [];
  lines: any[] = [];
  roles = ['ADMIN', 'Cadre', 'Formateur', 'Operateur'];

  private revealed = new Set<number>();

  constructor(
    private userSvc: UserService,
    private fb: FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();
    this.initForm();
  }

  // --- TABLEAU ---
  private normalize(u: any): OperatorRow {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: typeof u.role === 'string' ? u.role : (u.role?.name ?? ''),
      imageBase64: u.imageBase64 ?? '',
      plainPassword: u.plainPassword ?? null,
      departments: (u.departments || []).map((d: any) => d?.name ?? d),
      categories:  (u.categories || []).map((c: any) => c?.name ?? c),
      lignes:      (u.lignes || u.lines || []).map((l: any) => l?.nom ?? l)
    };
  }

  load(): void {
    this.loading = true;
    this.userSvc.getOperateurs().subscribe({
      next: data => {
        this.operators = (data || []).map((u: any) => this.normalize(u));
        this.loading = false;
      },
      error: e => {
        this.loading = false;
        if (e?.status !== 404) this.error = this.toErrorString(e);
      }
    });
  }

  private toErrorString(err: any): string {
    if (!err) return 'Une erreur est survenue.';
    if (typeof err === 'string') return err;
    if (err.error?.message) return err.error.message;
    return 'Erreur inconnue';
  }

  // --- PASSWORD MASK ---
  isRevealed(id: number) { return this.revealed.has(id); }
  toggleReveal(id: number) { this.isRevealed(id) ? this.revealed.delete(id) : this.revealed.add(id); }
  mask(pw?: string | null) { return pw ? '•'.repeat(Math.max(6, pw.length)) : '—'; }

  imgSrc(u: OperatorRow): string {
    const b = (u.imageBase64 || '').trim();
    return b ? (b.startsWith('data:image') ? b : 'data:image/png;base64,' + b) : 'assets/img/user.png';
  }
  onImgError(e: Event) { (e.target as HTMLImageElement).src = 'assets/img/default-avatar.png'; }

  // --- FORMULAIRE ---
  private initForm() {
    this.signupForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      role: ['', Validators.required],
      skills: [''],
      imageBase64: [''],
      departmentId: [null],
      categoryId: [null],
      lineId: [null]
    });

    this.userSvc.getDepartments().subscribe(d => this.departments = d);

    this.signupForm.get('departmentId')!.valueChanges.subscribe(id => {
      this.categories = []; this.lines = [];
      if (id) this.userSvc.getCategoriesByDepartment(id).subscribe(c => this.categories = c);
    });

    this.signupForm.get('categoryId')!.valueChanges.subscribe(id => {
      this.lines = [];
      if (id) this.userSvc.getLinesByCategory(id).subscribe(l => this.lines = l);
    });
  }

  onSubmit() {
    if (this.signupForm.invalid) { this.signupForm.markAllAsTouched(); return; }

    const v = this.signupForm.value;
    const payload: RegisterUserPayload = {
      name: v.name,
      email: v.email,
      password: v.password,
      role: v.role,
      skills: v.skills || null,
      imageBase64: v.imageBase64 || null,
      departments: v.departmentId ? [{ id: v.departmentId }] : [],
      categories:  v.categoryId ? [{ id: v.categoryId }] : [],
      lines:       v.lineId ? [{ id: v.lineId }] : []
    };

    this.userSvc.register(payload).subscribe({
      next: () => {
        Swal.fire('Succès', 'Opérateur ajouté avec succès', 'success');
        this.showForm = false;
        this.load(); // recharge la liste
      },
      error: () => Swal.fire('Erreur', 'Impossible d\'ajouter', 'error')
    });
  }
}
