import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserService, LoginRequest, LoginResponse } from '../services/user-service.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import Swal from "sweetalert2";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  loggedIn = false;

  constructor(private router: Router, private userService: UserService) {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required]),
    });
  }

  login() {
    if (this.loginForm.invalid) {
      Swal.fire({ icon: 'warning', title: 'Form Incomplete', text: 'Please fill in all fields.' });
      return;
    }

    const request: LoginRequest = this.loginForm.value;

    this.userService.login(request).subscribe({
      next: (data: LoginResponse) => {
        console.log("✅ Utilisateur connecté :", data);

        // Ajout du préfixe image
        let imageData = data.imageBase64;
        if (imageData && !imageData.startsWith('data:image')) {
          imageData = 'data:image/png;base64,' + imageData;
        }

        // Stocker les infos en session
        sessionStorage.setItem("userId", data.id.toString());
        sessionStorage.setItem("email", data.email);
        sessionStorage.setItem("role", data.role);
        sessionStorage.setItem("name", data.name);
        sessionStorage.setItem("imageBase64", imageData || '');
        sessionStorage.setItem("token", data.token);

        Swal.fire({
          icon: 'success',
          title: 'Login Successful',
          text: 'You have been logged in successfully!',
          timer: 2000,
          showConfirmButton: false
        });

        this.loggedIn = true;
        this.loginForm.reset();

        // 🔹 Redirection selon le rôle
        switch (data.role) {
          case 'ADMIN': this.router.navigate(['/admin']); break;
          case 'Formateur': this.router.navigate(['/my-courses']); break;
          case 'Cadre': this.router.navigate(['/formation']); break;
          case 'Operateur': this.router.navigate(['/formation']); break;
          default: this.router.navigate(['/login']);
        }
      },
      error: (err) => {
        console.error("❌ Erreur de connexion :", err);

        if (err.status === 401) {
          Swal.fire({ icon: 'error', title: 'Login Error', text: 'Incorrect password.' });
        } else if (err.status === 404) {
          Swal.fire({ icon: 'warning', title: 'User not found', text: 'No account found with this email.' });
        } else {
          Swal.fire({ icon: 'error', title: 'Server Error', text: 'Unable to connect to the server.' });
        }
      }
    });
  }

  logout() {
    this.loggedIn = false;
    sessionStorage.clear();
    this.router.navigateByUrl('/login');
  }
}
