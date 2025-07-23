import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../services/user-service.service';
import { UserRole, Department } from '../models/user';
import {Categorie} from "../models/formation"; // Ajout de Department

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  signupForm: FormGroup;
  loading = false;
  roles = Object.values(UserRole);       // ['ADMIN', 'Formateur', ...]
  departments = Object.values(Department); // ['PRODUCTION', 'IT_SUPPORT', ...]
imageBase64: string = '';
  categories = Object.values(Categorie);

  constructor(
    private fb: FormBuilder,
    private auth: UserService,
    private router: Router
  ) {
    this.signupForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['Operateur', Validators.required],
      department: ['', Validators.required],
      category: [''],  // champ dynamique
      ligne: [''],
      skills: [''] // Facultatif
    });
  }
onFileSelected(event: any) {
  const file = event.target.files[0];
  const reader = new FileReader();

  reader.onload = () => {
    this.imageBase64 = reader.result as string;
  };

  if (file) {
    reader.readAsDataURL(file);
  }
}
onSubmit() {
  if (this.signupForm.invalid) return;

  this.loading = true;

  const formData = {
    ...this.signupForm.value,
    imageBase64: this.imageBase64.split(',')[1] // retire "data:image/jpeg;base64,"
  };

  this.auth.register(formData).subscribe({
    next: () => {
      alert('✅ Registration successful');
      this.router.navigate(['/login']);
    },
    error: (err: any) => {
      alert('❌ Signup failed: ' + err.error);
      this.loading = false;
    }
  });
}

  shouldShowCategoryField(): boolean {
    return this.signupForm.get('department')?.value === 'PRODUCTION';
  }

  shouldShowLigneField(): boolean {
    const dept = this.signupForm.get('department')?.value;
    const cat = this.signupForm.get('category')?.value;
    return dept === 'PRODUCTION' && (cat === 'ASSEMBLAGE' || cat === 'CMS');
  }
  ngOnInit(): void {
    this.signupForm.get('department')?.valueChanges.subscribe(() => {
      this.signupForm.get('category')?.reset();
      this.signupForm.get('ligne')?.reset();
      this.signupForm.get('category')?.updateValueAndValidity();
      this.signupForm.get('ligne')?.updateValueAndValidity();
    });

    this.signupForm.get('category')?.valueChanges.subscribe(() => {
      this.signupForm.get('ligne')?.reset();
      this.signupForm.get('ligne')?.updateValueAndValidity();
    });

    this.signupForm.get('ligne')?.setValidators(() => {
      return this.shouldShowLigneField() ? Validators.required : null;
    });
  }


}
