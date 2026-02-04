import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator} from "@angular/material/paginator";
import {MatTableDataSource} from "@angular/material/table";
import {MatSort} from "@angular/material/sort";
import {UserInfoDTO, Notification, UserService} from 'src/app/services/user-service.service';
import {HttpClient} from "@angular/common/http";
import {Router} from "@angular/router";
import { fromEvent, interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = ['user', 'role', 'presence'];
  dataSource = new MatTableDataSource<UserInfoDTO>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
// Pour affichage des variations
  operateurChange: number = 0;
  totalChange: number = 0;
  activityChange: number = 0;

// Taille de page
  pageSize: number = 10;

  allUsers: UserInfoDTO[] = [];
  isLoadingUsers = false;
  private refreshSubscription!: Subscription;

  // Stat variables
  formateurCount = 0;
  operateurCount = 0;
  totalUsers = 0;
  activeUsers = 0;
  private readonly ONLINE_WINDOW_MS = 60 * 1000; // 1 min

  // Filtres
  searchQuery: string = '';
  roleFilter: string[] = [];
  private statsSub?: Subscription;
  private focusSub?: Subscription;
  private visSub?: Subscription;
  private pollSub?: Subscription;

  constructor(private userService: UserService, private http: HttpClient, private router: Router) {}

  refreshData(): void {
    this.loadUsers();
    this.loadOperateurCount();
    this.loadFormateurCount();

  }
  ngOnInit(): void {
    this.refreshData();

    // ⬅️ Un seul intervalle toutes les 30s : recharge du BACK, puis compute dans loadUsers()
    this.refreshSubscription = interval(30000).subscribe(() => this.loadUsers());

    // Recharge quand on revient sur l'onglet/fenêtre
    this.focusSub = fromEvent(window, 'focus').subscribe(() => this.loadUsers());
    this.visSub = fromEvent(document, 'visibilitychange').subscribe(() => {
      if (document.visibilityState === 'visible') this.loadUsers();
    });

    // ❌ supprime ceci (inutile si on a déjà l’intervalle 30s)
    // this.pollSub = interval(60000).subscribe(() => this.loadUsers());
  }


  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.dataSource.sortingDataAccessor = (item: any, property: string) => {
      if (property === 'presence') return this.isOnline(item) ? 1 : 0;
      return (item as any)[property];
    };
  }

// Ajoute dans la classe UsersComponent :



  sortData(event: any): void {
    // Ajoute du tri personnalisé ici si tu veux
    console.log('Sort event:', event);
  }

  exportData() {
    this.exportAsCSV(); // ou .exportAsExcel(), etc.
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
    this.focusSub?.unsubscribe();
    this.visSub?.unsubscribe();
    this.pollSub?.unsubscribe();
  }

  loadActiveUsersStats(): void {
    this.userService.getActiveUsersStats(24).subscribe({
      next: s => { this.activeUsers = s.count; this.activityChange = s.change; },
      error: err => console.error('Erreur stats actifs:', err)
    });
  }
  loadUsers(): void {
    this.isLoadingUsers = true;
    const currentUserId = Number(sessionStorage.getItem("userId"));

    this.userService.getAllUsers().subscribe(users => {
      const cleaned = users
        // 🔹 Exclure le compte connecté + tous les admins
        .filter(u =>
          u.id !== currentUserId &&
          u.role?.toLowerCase() !== 'admin' // <-- masque les admins
        )
        // 🔹 Corriger l’affichage de l’image
        .map(u => ({
          ...u,
          imageBase64: u.imageBase64?.startsWith('data:image')
            ? u.imageBase64
            : u.imageBase64
              ? `data:image/png;base64,${u.imageBase64}`
              : 'assets/img/default-avatar.png'
        }));

      this.allUsers = cleaned;
      this.totalUsers = cleaned.length;

      this.dataSource.data = cleaned;
      this.applyFilter();
      this.computeActivityStatsFromLocal();

      this.isLoadingUsers = false;
    });
  }

  loadOperateurCount(): void {
    this.userService.getOperateurCount().subscribe({
      next: count => this.operateurCount = count,
      error: err => console.error('Erreur opérateurs:', err)
    });
  }

  loadFormateurCount(): void {
    this.userService.getFormateurCount().subscribe({
      next: count => this.formateurCount = count,
      error: err => console.error('Erreur formateurs:', err)
    });
  }

  applyFilter(): void {
    this.dataSource.filterPredicate = (data: UserInfoDTO, filter: string): boolean => {
      const parsedFilter = JSON.parse(filter);

      const search = parsedFilter.search?.toLowerCase() || '';
      const roles: string[] = parsedFilter.roles || [];

      const matchSearch =
        data.name?.toLowerCase().includes(search) ||
        data.email?.toLowerCase().includes(search) ||
        data.role?.toLowerCase().includes(search);

      const matchRole =
        roles.length === 0 || roles.map(r => r.toLowerCase()).includes(data.role?.toLowerCase());

      return matchSearch && matchRole;
    };

    const filterObject = {
      search: this.searchQuery,
      roles: this.roleFilter
    };

    this.dataSource.filter = JSON.stringify(filterObject);
  }

  onPageChange(event: any): void {
    this.paginator.pageIndex = event.pageIndex;
    this.paginator.pageSize = event.pageSize;
  }

  // Actions (exemples)
  editUser(user: UserInfoDTO) {
    console.log('Modifier', user);
  }

  confirmDelete(user: UserInfoDTO) {
    console.log('Suppression confirmée', user);
  }

  viewDetails(user: UserInfoDTO) {
    console.log('Détails:', user);
  }

  sendMessage(user: UserInfoDTO) {
    console.log('Message à:', user);
  }

  resetPassword(user: UserInfoDTO) {
    console.log('Réinitialiser mot de passe:', user);
  }

  exportAsCSV() {
    console.log('Export CSV');
  }

  exportAsExcel() {
    console.log('Export Excel');
  }

  exportAsPDF() {
    console.log('Export PDF');
  }



  isOnline(user: UserInfoDTO): boolean {
    if (!user?.lastSeen) return false;
    const last = new Date(user.lastSeen as any).getTime();
    return (Date.now() - last) <= this.ONLINE_WINDOW_MS;
  }


  timeAgo(value: Date | string | number | null | undefined): string {
    if (!value) return 'il y a longtemps';
    const then = new Date(value).getTime();
    const diff = Math.max(0, Date.now() - then);
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return `il y a ${sec}s`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `il y a ${min} min`;
    const h = Math.floor(min / 60);
    if (h < 24) return `il y a ${h} h`;
    const d = Math.floor(h / 24);
    if (d < 30) return `il y a ${d} j`;
    const mo = Math.floor(d / 30);
    if (mo < 12) return `il y a ${mo} mois`;
    const y = Math.floor(mo / 12);
    return `il y a ${y} an${y>1?'s':''}`;
  }

  lastActiveAgo: string = '—';

  private computeActivityStatsFromLocal(): void {
    const now = Date.now();
    const toMs = (d?: any) => d ? new Date(d).getTime() : 0;

    // 🔹 Utiliser la même fenêtre que isOnline()
    this.activeUsers = this.allUsers.filter(u => now - toMs(u.lastSeen) <= this.ONLINE_WINDOW_MS).length;

    // 🔹 Variation % sur 24h (inchangé)
    const H24 = 24 * 60 * 60 * 1000;
    const since = now - H24;
    const prevStart = since - H24;
    const prevEnd = since;

    const currentCount = this.allUsers.filter(u => {
      const t = toMs(u.lastSeen);
      return t >= since && t <= now;
    }).length;

    const prevCount = this.allUsers.filter(u => {
      const t = toMs(u.lastSeen);
      return t >= prevStart && t < prevEnd;
    }).length;

    let change = 0;
    if (prevCount === 0) {
      change = currentCount > 0 ? 100 : 0;
    } else {
      change = ((currentCount - prevCount) / prevCount) * 100;
    }

    // 🔹 Dernière activité
    const maxSeen = Math.max(...this.allUsers.map(u => toMs(u.lastSeen)));
    this.lastActiveAgo = maxSeen > 0 ? this.timeAgo(maxSeen) : '—';

    this.activityChange = Math.round(change * 10) / 10;
  }



}
