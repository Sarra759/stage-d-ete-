import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UserService } from 'src/app/services/user-service.service';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {NotificationsService} from "../../services/notifications.service";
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
  notificationCount: number = 0; // Compteur dynamique

  constructor(
    private translate: TranslateService,
    private authService: UserService,
    private notificationsService: NotificationsService, // ✅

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
    this.userRole = sessionStorage.getItem('role') || 'Admin';

    const userId = Number(sessionStorage.getItem('userId'));
    if (userId) {
      // 🔹 Récupère l'utilisateur depuis la DB
      this.authService.getUserById(userId).subscribe({
        next: (user) => {
          this.userName = user.name || 'Admin';
          this.userRole = user.role || 'Admin';

          if (user.imageBase64) {
            if (user.imageBase64.startsWith('http')) {
              this.userImage = user.imageBase64; // déjà URL
            } else {
              this.userImage = `http://localhost:8088/files/${user.imageBase64}`;
            }
          } else {
            this.userImage = 'assets/img/default-avatar.png';
          }
        },
        error: (err) => {
          console.error('Erreur chargement utilisateur:', err);
          this.userImage = 'assets/img/default-avatar.png';
        }
      });

      // 🔹 Charger compteur de notifications
      this.notificationsService.getUnreadCountForUser(userId).subscribe({
        next: count => this.notificationCount = count,
        error: err => console.error('Erreur chargement count:', err)
      });
    }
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

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.src = 'assets/img/default-avatar.png'; // ou un autre chemin par défaut
  }

  notifications: { message: string }[] = [
    { message: 'New course added successfully!' },
    { message: '2 users registered today' }
  ];



  clearAllNotifications() {
    this.notifications = [];
  }

  usersOpen = false;

  toggleUsers() {
    this.usersOpen = !this.usersOpen;
  }



}
