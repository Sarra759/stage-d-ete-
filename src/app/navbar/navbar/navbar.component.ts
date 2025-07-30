import { Component } from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import {MatToolbarModule} from '@angular/material/toolbar';
import {NavigationEnd, Router} from "@angular/router";
import {UserService} from "../../services/user-service.service";
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  showNavbar = false;
  isAdmin = false;
  userRole: string = '';
  userName: string = ''; // Ajouté pour le nom d'utilisateur
  userImage: string = '';
  hoverDropdown: boolean = false;
  constructor(private router: Router, private userService: UserService) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;
        const loggedIn = !!sessionStorage.getItem('email');
        this.userImage = sessionStorage.getItem('imageBase64') || '';

        const hideRoutes = ['/login', '/signup', '/forgot-password'];
        const mustHide = hideRoutes.some(r => url.startsWith(r));
        const isAdminDash = url.startsWith('/dashboard');

        this.showNavbar = loggedIn && !mustHide && !isAdminDash;
        this.isAdmin = sessionStorage.getItem('role') === 'ADMIN';
        this.userRole = (sessionStorage.getItem('role') || '').toLowerCase();
        this.userName = sessionStorage.getItem('username') || ''; // Récupère le nom d'utilisateur
      }
    });
  }
  logout(): void {
    const userId = sessionStorage.getItem('userId'); // ✅ correspond à login.component.ts
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    this.userService.logoutWithId(Number(userId)).subscribe({
      next: () => {
        sessionStorage.clear();
        localStorage.clear();
        this.router.navigate(['/login']);
      },
      error: err => {
        console.error('Erreur de déconnexion :', err);
        sessionStorage.clear();
        localStorage.clear();
        this.router.navigate(['/login']);
      }
    });
  }

  getImageUrl(image: string): string {
    // Si c’est une base64 string
    if (image.startsWith('data:image')) {
      return image;
    }

    // Sinon si c’est juste un nom de fichier (à adapter selon ton backend)
    return `http://localhost:8080/images/${image}`;
  }

}
