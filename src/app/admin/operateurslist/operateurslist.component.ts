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
  editingId: number | null = null;
  // --- LISTE ---
  loading = false;
  error = '';
  operators: OperatorRow[] = [];
  displayedColumns = ['avatar', 'name', 'email', 'departments', 'categories', 'lignes', 'actions'];

  // --- FORM ---
  signupForm!: FormGroup;
  showForm = false; // 👈 toggle formulaire
  departments: any[] = [];
  categories: any[] = [];
  lines: any[] = [];
  roles = [ 'Operateur'];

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
      password: [''], // ⚡ non requis ici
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
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    const v = this.signupForm.value;
    const payload: any = {
      name: v.name,
      email: v.email,
      role: v.role,
      skills: v.skills || null,
      imageBase64: v.imageBase64 || null,
      departmentIds: v.departmentId ? [v.departmentId] : [],
      categoryIds: v.categoryId ? [v.categoryId] : [],
      lineIds: v.lineId ? [v.lineId] : []
    };

    if (this.editingId) {
      // ✅ Mode édition
      if (v.password && v.password.trim() !== '') {
        payload.password = v.password; // ajouter uniquement si rempli
      }

      this.userSvc.updateUser(this.editingId, payload).subscribe({
        next: () => {
          Swal.fire('Succès', 'Opérateur mis à jour', 'success');
          this.showForm = false;
          this.editingId = null;
          this.load();
        },
        error: () => Swal.fire('Erreur', 'Impossible de mettre à jour', 'error')
      });
    } else {
      // ✅ Mode création → mot de passe obligatoire
      payload.password = v.password;

      this.userSvc.createOperator(payload).subscribe({
        next: (resp) => {
          Swal.fire('Succès', resp.message, 'success');
          this.showForm = false;
          this.load();
        },
        error: () => Swal.fire('Erreur', 'Impossible d\'ajouter', 'error')
      });
    }
  }
  onResetPassword(userId: number) {
    Swal.fire({
      title: 'Reset password?',
      html: `
      <img src="assets/img/reset-password.png"
           alt="Reset Password"
           class="animate__animated animate__tada animate__slow"
           style="width:100px; height:100px; margin-bottom:15px;">
      <p>A new password will be generated and sent to the user.</p>
    `,
      showCancelButton: true,
      confirmButtonText: 'Yes, reset',
      cancelButtonText: 'Cancel',
      background: '#fff',
      confirmButtonColor: '#6f42c1',
      cancelButtonColor: '#6c757d',
      buttonsStyling: true,
      reverseButtons: true,
      customClass: {
        popup: 'animate__animated animate__fadeInDown',
        title: 'fw-bold',
        htmlContainer: 'text-muted'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.userSvc.resetPassword(userId).subscribe({
          next: (resp) => {
            Swal.fire({
              title: 'Success 🎉',
              html: `Password has been reset: <b>${resp.newPassword}</b>`,
              icon: 'success',
              customClass: {
                popup: 'animate__animated animate__bounceIn'
              }
            });
            this.load();
          },
          error: () =>
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Unable to reset password',
              customClass: {
                popup: 'animate__animated animate__shakeX'
              }
            })
        });
      }
      else if (result.dismiss === Swal.DismissReason.cancel) {
        console.log("❌ Password reset was cancelled by the user.");

        Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        }).fire({
          icon: 'info',
          title: 'Cancelled',
          text: 'Password reset has been cancelled.'
        });
      }
    });
  }


  startEdit(op: OperatorRow) {
    this.editingId = op.id;
    this.showForm = true;

    // Récupérer les IDs à partir des noms déjà affichés
    const deptId = this.departments.find(d => d.name === op.departments[0])?.id || null;
    const catId  = this.categories.find(c => c.name === op.categories[0])?.id || null;
    const lineId = this.lines.find(l => l.nom === op.lignes[0])?.id || null;

    this.signupForm.patchValue({
      name: op.name,
      email: op.email,
      role: op.role,
      password: '',  // ⚡ vide en édition
      departmentId: deptId,
      categoryId: catId,
      lineId: lineId
    });
  }



}

