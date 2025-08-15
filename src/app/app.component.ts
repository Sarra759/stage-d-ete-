// app.component.ts
import { Router, NavigationEnd } from '@angular/router';
import { UserService } from './services/user-service.service';
// + ajoute l'import avec alias
import { NotificationsService, Notification as ApiNotification } from './services/notifications.service';
import { Component, OnDestroy, OnInit, HostListener } from '@angular/core';
import { forkJoin, of, Subscription, interval, fromEvent } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit, OnDestroy {
  showNavbar = false;
  isAdmin = false;
  userRole: string = '';
  userName: string = '';
  hoverQuizDropdown = false;

  userImage: string = '';
  hoverDropdown: boolean = false;
  hideNavLinks = false;
  notifications: ApiNotification[] = [];
  notifOpen = false;
  loadingNotif = false;
  unreadCount = 0;   // ← le badge (tu l'as déjà déclaré)
  private badgeInterval?: Subscription;
  // 👇 présence
  private hbSub?: Subscription;
  private visSub?: Subscription;
  private unreadSub?: Subscription; // 👈 ajout

  constructor(private router: Router, private userService: UserService,    private notifSrv: NotificationsService,          // 👈 injecte le service
  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;
        const loggedIn = !!sessionStorage.getItem('email');
        this.userImage = sessionStorage.getItem('imageBase64') || '';

        const hideRoutes = ['/login', '/signup', '/forgot-password'];
        const mustHide = hideRoutes.some((r) => url.startsWith(r));
        const isAdminDash = url.startsWith('/dashboard');
        const isQuizStart = url.startsWith('/start/');

        this.showNavbar = loggedIn && !mustHide && !isAdminDash;
        this.hideNavLinks = isQuizStart;

        // ⚠️ adapte si tes rôles ne sont pas "ADMIN"
        this.isAdmin = sessionStorage.getItem('role') === 'ADMIN';

        this.userRole = (sessionStorage.getItem('role') || '').toLowerCase();
        this.userName = sessionStorage.getItem('username') || '';
      }
      const uid = Number(sessionStorage.getItem('userId') || 0);
      if (uid) this.refreshUnread(uid); // 👈 rafraîchir le badge à chaque navigation

    });
  }

  // ========= Présence (heartbeat) =========
  ngOnInit(): void {
    const userId = Number(sessionStorage.getItem('userId'));
    if (!userId) return;
    this.refreshUnread(userId); // 1er chargement du badge

    this.unreadSub = interval(60000).subscribe(() => { // toutes les 60s (optionnel)
      this.refreshUnread(userId);
    });
    this.loadUnreadCount();
    this.badgeInterval = interval(30000).subscribe(() => this.loadUnreadCount());

    // Ping immédiat si l’onglet est visible
    if (document.visibilityState === 'visible') {
      this.userService.pingPresence(userId).subscribe({
        error: (e) => console.debug('ping initial ignoré', e),
      });
    }

    // Ping toutes les 30s si l’onglet est visible
    this.hbSub = interval(30000).subscribe(() => {
      if (document.visibilityState === 'visible') {
        this.userService.pingPresence(userId).subscribe({
          error: (e) => console.debug('ping interval ignoré', e),
        });
      }
    });

    // Quand l’onglet redevient visible → ping
    this.visSub = fromEvent(document, 'visibilitychange').subscribe(() => {
      if (document.visibilityState === 'visible') {
        this.userService.pingPresence(userId).subscribe({
          error: (e) => console.debug('ping visibility ignoré', e),
        });
      }
    });

    // Soft logout à la fermeture / refresh
    window.addEventListener('beforeunload', () => {
      const id = Number(sessionStorage.getItem('userId'));
      if (id) this.userService.softLogout(id);
    });
  }
  private refreshUnread(userId: number) {
    this.notifSrv.getUnreadCountForUser(userId).subscribe({
      next: (c) => (this.unreadCount = c ?? 0),
      error: () => (this.unreadCount = 0),
    });
  }

  ngOnDestroy(): void {
    this.hbSub?.unsubscribe();
    this.visSub?.unsubscribe();
    this.unreadSub?.unsubscribe(); // 👈 éviter les fuites
    this.badgeInterval?.unsubscribe();

  }
  // =======================================
  logout(): void {
    const userId = sessionStorage.getItem('userId');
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
      error: (err) => {
        console.error('Erreur de déconnexion :', err);
        sessionStorage.clear();
        localStorage.clear();
        this.router.navigate(['/login']);
      },
    });
  }

  get formattedRole(): string {
    if (!this.userRole) return '';
    switch (this.userRole.toUpperCase()) {
      case 'RECEPTIONIST':
        return 'Réceptionniste';
      case 'OPERATEUR':
        return 'Opérateur';
      case 'FORMATEUR':
        return 'Formateur';
      default:
        return this.userRole.charAt(0).toUpperCase() + this.userRole.slice(1).toLowerCase();
    }
  }

  getImageUrl(base64: string): string {
    return base64 && base64.startsWith('data:image') ? base64 : 'data:image/png;base64,' + (base64 || '');
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/img/default-avatar.png';
  }

  private get userId(): number {
    return Number(sessionStorage.getItem('userId') || 0);
  }

  loadUnreadCount(): void {
    if (!this.userId) return;
    this.notifSrv.getUnreadCountForUser(this.userId).subscribe({
      next: (n) => this.unreadCount = n ?? 0,
      error: () => this.unreadCount = 0
    });
  }

  openNotifPanel(): void {
    if (!this.userId) return;
    this.notifOpen = true;
    this.loadingNotif = true;

    this.notifSrv.getNotificationsForUser(this.userId).subscribe({
      next: (list) => {
        // garde les 10 dernières
        this.notifications = (list || []).slice(0, 10);

        // marquer comme lues côté back (pour celles non lues)
        const unread = this.notifications.filter(n => !n.read);
        if (unread.length) {
          forkJoin(unread.map(n => this.notifSrv.markAsRead(n.id))).subscribe({
            complete: () => this.unreadCount = 0
          });
        }
      },
      error: () => {},
      complete: () => this.loadingNotif = false
    });
  }

  closeNotifPanel(): void {
    this.notifOpen = false;
  }

// Fermer si clic à l’extérieur
  @HostListener('document:click', ['$event'])
  onDocClick(ev: MouseEvent) {
    const target = ev.target as HTMLElement;
    if (!target.closest('.notif-bell-wrapper')) {
      this.closeNotifPanel();
    }
  }

}
