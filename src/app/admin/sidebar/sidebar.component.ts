import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UserService } from 'src/app/services/user-service.service'; // adapte le chemin
import { Router } from '@angular/router';
@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {

  currentDate: Date = new Date();
  userName: string = 'Admin';
  userImage: string = 'assets/images/default-profile.png';
  constructor(private translate: TranslateService,     private authService: UserService,
              private router: Router,
  ) {
    const lang = localStorage.getItem('lang') || 'fr';
    translate.use(lang);
  }

  switchLanguage(lang: string) {
    if (lang) {
      this.translate.use(lang);
      localStorage.setItem('lang', lang);
    }
  }

  ngOnInit(): void {
    // Récupérez les données utilisateur depuis le service
    this.userName = sessionStorage.getItem('name') || 'Admin';
    this.userImage = sessionStorage.getItem('imageBase64') || 'assets/images/default-profile.png';
  }
  onLanguageChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const selectedLang = selectElement.value;
    this.switchLanguage(selectedLang);
  }
  logout(): void {
    const userId = sessionStorage.getItem('userId'); // ✅ correspond à login.component.ts
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    this.authService.logoutWithId(Number(userId)).subscribe({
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

  protected readonly HTMLSelectElement = HTMLSelectElement;
}
