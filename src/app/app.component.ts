import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { UserService } from './services/user-service.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  showNavbar = false;
  isAdmin = false;
  userRole: string = '';
  userName: string = ''; // Ajouté pour le nom d'utilisateur
  userImage: string = '';
  hoverDropdown: boolean = false; // ✅ Ajoute cette ligne
  hideNavLinks = false;

  constructor(private router: Router, private userService: UserService) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;
        const loggedIn = !!sessionStorage.getItem('email');
        this.userImage = sessionStorage.getItem('imageBase64') || '';

        const hideRoutes = ['/login', '/signup', '/forgot-password'];
        const mustHide = hideRoutes.some(r => url.startsWith(r));
        const isAdminDash = url.startsWith('/dashboard');
        const isQuizStart = url.startsWith('/start/'); // ⬅️ quiz en cours

        this.showNavbar = loggedIn && !mustHide && !isAdminDash;
        this.hideNavLinks = isQuizStart;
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
  get formattedRole(): string {
    if (!this.userRole) return '';
    switch (this.userRole.toUpperCase()) {
      case 'RECEPTIONIST': return 'Réceptionniste';
      case 'OPERATEUR': return 'Opérateur';
      case 'FORMATEUR': return 'Formateur';
      default:
        return this.userRole.charAt(0).toUpperCase() + this.userRole.slice(1).toLowerCase();
    }
  }
  getImageUrl(base64: string): string {
    return base64.startsWith('data:image') ? base64 : 'data:image/png;base64,' + base64;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/img/default-avatar.png';
  }

}
