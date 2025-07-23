import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserService, LoginRequest, LoginResponse } from '../services/user-service.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';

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

          if (error.status === 403) {
            this.loginmsg = "Votre compte est banni.";
          } else if (error.status === 401) {
            this.loginmsg = "Mot de passe incorrect.";
          } else if (error.status === 400) {
            this.loginmsg = error.error || "Utilisateur non trouvé.";
          } else {
            this.loginmsg = "Une erreur est survenue. Veuillez réessayer.";
          }
        }
      );
    } else {
      this.successlogin = true;
      this.alert2 = "alert-danger";
      this.loginmsg = "Veuillez remplir correctement tous les champs.";
    }
  }

  logout() {
    this.loggedIn = false;
    this.loggedOut = true;
    sessionStorage.clear();
    this.router.navigateByUrl('/login');
  }
}
