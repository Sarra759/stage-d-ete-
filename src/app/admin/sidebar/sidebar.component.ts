import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UserService } from 'src/app/services/user-service.service';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  currentDate: Date = new Date();
  userName: string = 'Admin';
  userImage: string = 'assets/images/default-profile.png';
  userRole: string = 'Admin'; // ✅ AJOUTÉ

  constructor(
    private translate: TranslateService,
    private authService: UserService,
    private router: Router
  ) {
    const lang = localStorage.getItem('lang') || 'fr';
    translate.use(lang);
  }
  menuItems = [
    { icon: 'dashboard', title: 'Dashboard', link: '/admin/dashboard', badge: '', notification: false },
    { icon: 'people', title: 'Users', link: '/admin/users', badge: '3', notification: true },
    { icon: 'school', title: 'Courses', link: '/admin/formations', badge: '', notification: false },
    { icon: 'settings', title: 'Settings', link: '/admin/settings', badge: '', notification: false },
    { icon: 'assessment', title: 'Reports', link: '/admin/reports', badge: 'New', notification: false }
  ];
  ngOnInit(): void {
    this.userName = sessionStorage.getItem('name') || 'Admin';
    this.userImage = sessionStorage.getItem('imageBase64') || 'assets/images/default-profile.png';
    this.userRole = sessionStorage.getItem('role') || 'Admin'; // ✅ AJOUTÉ
  }

  switchLanguage(lang: string) {
    if (lang) {
      this.translate.use(lang);
      localStorage.setItem('lang', lang);
    }
  }

  onLanguageChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.switchLanguage(selectElement.value);
  }

  logout(): void {
    const userId = sessionStorage.getItem('userId');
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
}
