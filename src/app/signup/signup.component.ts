import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../services/user-service.service';
import { RegisterUserPayload } from '../services/user-service.service';
import Swal from "sweetalert2";

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent implements OnInit {
  signupForm!: FormGroup;

  departments: any[] = [];
  categories: any[] = [];
  lines: any[] = [];

  // Respecte les noms exacts de l'enum côté back (ADMIN, Cadre, Formateur, Operateur)
  roles = ['ADMIN', 'Cadre', 'Formateur', 'Operateur'];

  loading = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@gmail\.com$/)  // 👈 seulement Gmail
      ]],
      password: ['', Validators.required],
      role: ['', Validators.required],
      skills: [''],
      imageBase64: [''],
      departmentId: [null],
      categoryId: [null],
      lineId: [null]
    });

    // Charger les départements
    this.userService.getDepartments().subscribe(d => this.departments = d);

    // Charger catégories quand le département change
    this.signupForm.get('departmentId')!.valueChanges.subscribe((deptId: number | null) => {
      this.categories = [];
      this.lines = [];
      this.signupForm.patchValue({ categoryId: null, lineId: null });
      if (deptId) {
        this.userService.getCategoriesByDepartment(deptId)
          .subscribe(c => this.categories = c);
      }
    });

    // Charger lignes quand la catégorie change
    this.signupForm.get('categoryId')!.valueChanges.subscribe((catId: number | null) => {
      this.lines = [];
      this.signupForm.patchValue({ lineId: null });
      if (catId) {
        this.userService.getLinesByCategory(catId)
          .subscribe(l => this.lines = l);
      }
    });
  }

  onFileChange(event: any) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // on peut envoyer la DataURL entière; si tu préfères: extraire après la virgule
      this.signupForm.patchValue({ imageBase64: reader.result as string });
    };
    reader.readAsDataURL(file);
  }

  onSubmit() {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    const v = this.signupForm.value;

    // Adapter aux attentes du back : tableaux d'objets { id }
    const payload: RegisterUserPayload = {
      name: v.name,
      email: v.email,
      password: v.password,
      role: v.role, // 'ADMIN' | 'Cadre' | 'Formateur' | 'Operateur'
      skills: v.skills ? String(v.skills) : null,
      imageBase64: v.imageBase64 || null,
      departments: v.departmentId ? [{ id: Number(v.departmentId) }] : [],
      categories:  v.categoryId  ? [{ id: Number(v.categoryId)  }] : [],
      lines:       v.lineId      ? [{ id: Number(v.lineId)      }] : [],
    };

    this.loading = true;
    this.userService.register(payload).subscribe({
      next: () => {
        this.loading = false;
        Swal.fire({
          icon: 'success',
          title: 'Registration successful!',
          showConfirmButton: false,
          timer: 2000
        });
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        const msg = typeof err?.error === 'string' ? err.error : 'Registration failed.';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: msg,
        });
        console.error('Register error', err);
      }
    });

  }

  // 👇 ajoute ceci
  hidePassword = true;
  togglePasswordVisibility() { this.hidePassword = !this.hidePassword; }

  // exposer une propriété calculée pour le template
  get imageBase64(): string | null {
    return this.signupForm?.get('imageBase64')?.value ?? null;
  }

// alias pour correspondre au (change)="onFileSelected($event)"
  onFileSelected(e: any) {
    this.onFileChange(e);
  }

}

