import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { UserService } from '../services/user-service.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html'
})
export class ForgotPasswordComponent {
  stage: 'email' | 'otp' | 'reset' = 'email';
  email: string = '';
  message: string = '';
  success: boolean = false;
  loading: boolean = false;

  emailForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  otpForm = new FormGroup({
    otp: new FormControl('', [Validators.required, Validators.pattern(/^\d{6}$/)])
  });

  passwordForm = new FormGroup({
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    repeatPassword: new FormControl('', [Validators.required])
  });

  constructor(private userService: UserService, private router: Router) {}

  sendOtp() {
    if (!this.emailForm.valid) return;
    this.loading = true;
    this.email = this.emailForm.value.email!;
    this.message = '';

    this.userService.sendOtp(this.email).subscribe({
      next: () => {
        this.stage = 'otp';
        this.message = '✅ OTP envoyé à votre email.';
        this.success = true;
        this.loading = false;
      },
      error: (err) => {
        this.message = '❌ Erreur lors de l’envoi de l’OTP.';
        this.success = false;
        this.loading = false;
        console.error(err);
      }
    });
  }

verifyOtp() {
  if (!this.otpForm.valid) return;
  const otp = this.otpForm.value.otp!;
  this.loading = true;
  this.message = '';
this.userService.verifyOtp(Number(otp), this.email).subscribe({
  next: (res) => {
    this.stage = 'reset';
    this.message = res; // ✅ C’est maintenant une chaîne de texte
    this.success = true;
    this.loading = false;
  },
  error: (err) => {
    if (typeof err.error === 'string') {
      this.message = err.error;
    } else if (err.error && err.error.message) {
      this.message = err.error.message;
    } else {
      this.message = '❌ Une erreur est survenue lors de la vérification du code.';
    }

    this.success = false;
    this.loading = false;
    console.error(err);
  }
});

}


resetPassword() {
  if (!this.passwordForm.valid) return;

  const password = this.passwordForm.get('password')!.value!;
  const repeatPassword = this.passwordForm.get('repeatPassword')!.value!;

  if (password !== repeatPassword) {
    this.message = '❌ Les mots de passe ne correspondent pas.';
    this.success = false;
    return;
  }

  this.loading = true;
  this.userService.changePassword(this.email, { password, repeatPassword }).subscribe({
    next: (res) => {
      this.message = '✅ Mot de passe changé avec succès.';
      this.success = true;
      this.loading = false;

      // ✅ Attendre 2 secondes puis rediriger vers /login
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
    },
    error: () => {
      this.message = '❌ Erreur lors du changement de mot de passe.';
      this.success = false;
      this.loading = false;
    }
  });
}


}
