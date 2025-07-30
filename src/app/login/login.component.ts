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
  successlogin: boolean = false;
  alert2: string = '';
  loginmsg: string = '';
  loggedIn: boolean = false;
  loggedOut: boolean = true;
  constructor(private router: Router, private userService: UserService) {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required]),
    });
  }
  login() {
    if (this.loginForm.valid) {
      const request = this.loginForm.value;

      this.userService.login(request).subscribe(
        (data: LoginResponse) => {
          console.log("Utilisateur connecté :", data);
          this.successlogin = true;
          Swal.fire({
            icon: 'success',
            title: 'Login Successful',
            text: 'You have been logged in successfully!',
            timer: 2000,
            showConfirmButton: false
          });
          this.alert2 = "alert-success";
          this.loginmsg = data.message;

          // ✅ Ajoute le préfixe base64 si nécessaire
          let imageData = data.imageBase64;
          if (imageData && !imageData.startsWith('data:image')) {
            imageData = 'data:image/png;base64,' + imageData;
          }

          sessionStorage.setItem("userId", data.id.toString());
          sessionStorage.setItem("email", data.email);
          sessionStorage.setItem("role", data.role);
          sessionStorage.setItem("name", data.name);
          sessionStorage.setItem("imageBase64", imageData); // ✅ Corrigé ici

          this.loggedIn = true;
          this.loggedOut = false;
          this.loginForm.reset();

          switch(data.role) {
            case 'ADMIN':
              this.router.navigate(['/admin']); // Redirection directe vers le dashboard admin
              break;
            case 'Formateur':
              this.router.navigate(['/my-courses']);
              break;
            case 'Cadre':
              this.router.navigate(['/formation']);
              break;
            case 'Operateur':
              this.router.navigate(['formation']);
              break;
            default:
              this.router.navigate(['/login']);
          }
        },
        (error: any) => {
          console.error("Erreur de connexion :", error);
          this.successlogin = true;
          this.alert2 = "alert-danger";

          if (error.status === 401) {
            Swal.fire({
              icon: 'error',
              title: 'Login Error',
              text: 'Incorrect password.'
            });
          } else if (error.status === 404) {
            Swal.fire({
              icon: 'warning',
              title: 'User not found',
              text: 'No account found with this email.'
            });
          }else {
            Swal.fire({
              icon: 'error',
              title: 'Server Error',
              text: 'Unable to connect to the server. Please try again later.'
            });
          }
        }
      );
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Form Incomplete',
        text: 'Please fill in all the fields correctly.',
      });
    }
  }
  logout() {
    this.loggedIn = false;
    this.loggedOut = true;
    sessionStorage.clear();
    this.router.navigateByUrl('/login');
  }
}
