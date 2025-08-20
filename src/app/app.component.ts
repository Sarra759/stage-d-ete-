import { Router, NavigationEnd } from '@angular/router';
import { UserService } from './services/user-service.service';
import { NotificationsService, Notification as ApiNotification } from './services/notifications.service';
import { Component, OnDestroy, OnInit, HostListener } from '@angular/core';
import { forkJoin, Subscription, interval, fromEvent } from 'rxjs';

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
  unreadCount = 0;

  private badgeInterval?: Subscription;
  private hbSub?: Subscription;
  private visSub?: Subscription;
  private unreadSub?: Subscription;

  constructor(
    private router: Router,
    private userService: UserService,
    private notifSrv: NotificationsService
  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;

        // ✅ Vérification par userId plutôt que email
        const loggedIn = !!sessionStorage.getItem('userId');
        this.userImage = sessionStorage.getItem('imageBase64') || '';

        const hideRoutes = ['/login', '/signup', '/forgot-password'];
        const mustHide = hideRoutes.some((r) => url.startsWith(r));
        const isAdminDash = url.startsWith('/dashboard');
        const isQuizStart = url.startsWith('/start/');

        // ✅ Navbar reste affichée tant qu'un userId existe
        this.showNavbar = loggedIn && !mustHide && !isAdminDash;
        this.hideNavLinks = isQuizStart;

        this.isAdmin = sessionStorage.getItem('role') === 'ADMIN';
        this.userRole = (sessionStorage.getItem('role') || '').toLowerCase();
        this.userName = sessionStorage.getItem('username') || '';
      }

      const uid = Number(sessionStorage.getItem('userId') || 0);
      if (uid) this.refreshUnread(uid);
    });
  }

  // ========= Présence (heartbeat) =========
  ngOnInit(): void {
    const userId = Number(sessionStorage.getItem('userId'));
    if (!userId) return;

    this.refreshUnread(userId);
    this.unreadSub = interval(60000).subscribe(() => this.refreshUnread(userId));
    this.loadUnreadCount();
    this.badgeInterval = interval(30000).subscribe(() => this.loadUnreadCount());

    if (document.visibilityState === 'visible') {
      this.userService.pingPresence(userId).subscribe({
        error: (e) => console.debug('ping initial ignoré', e),
      });
    }

    this.hbSub = interval(30000).subscribe(() => {
      if (document.visibilityState === 'visible') {
        this.userService.pingPresence(userId).subscribe({
          error: (e) => console.debug('ping interval ignoré', e),
        });
      }
    });

    this.visSub = fromEvent(document, 'visibilitychange').subscribe(() => {
      if (document.visibilityState === 'visible') {
        this.userService.pingPresence(userId).subscribe({
          error: (e) => console.debug('ping visibility ignoré', e),
        });
      }
    });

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
    this.unreadSub?.unsubscribe();
    this.badgeInterval?.unsubscribe();
  }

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
      case 'Cadre':
        return 'Cadre';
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
      next: (n) => (this.unreadCount = n ?? 0),
      error: () => (this.unreadCount = 0),
    });
  }

  openNotifPanel(): void {
    if (!this.userId) return;
    this.notifOpen = true;
    this.loadingNotif = true;

    this.notifSrv.getNotificationsForUser(this.userId).subscribe({
      next: (list) => {
        this.notifications = (list || []).slice(0, 10);

        const unread = this.notifications.filter((n) => !n.read);
        if (unread.length) {
          forkJoin(unread.map((n) => this.notifSrv.markAsRead(n.id))).subscribe({
            complete: () => (this.unreadCount = 0),
          });
        }
      },
      error: () => {},
      complete: () => (this.loadingNotif = false),
    });
  }

  closeNotifPanel(): void {
    this.notifOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(ev: MouseEvent) {
    const target = ev.target as HTMLElement;
    if (!target.closest('.notif-bell-wrapper')) {
      this.closeNotifPanel();
    }
  }
}
