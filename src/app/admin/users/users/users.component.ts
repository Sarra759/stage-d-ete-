import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator} from "@angular/material/paginator";
import {MatTableDataSource} from "@angular/material/table";
import {MatSort} from "@angular/material/sort";
import {UserInfoDTO, Notification, UserService} from 'src/app/services/user-service.service';
import {HttpClient} from "@angular/common/http";
import {interval, Subscription} from "rxjs";
import {Router} from "@angular/router";

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = ['user', 'role', 'lastActivity', 'status', 'actions'];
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

  // Filtres
  searchQuery: string = '';
  roleFilter: string[] = [];

  constructor(private userService: UserService, private http: HttpClient, private router: Router) {}

  refreshData(): void {
    this.loadUsers();
    this.loadOperateurCount();
    this.loadFormateurCount();
  }
  ngOnInit(): void {
    this.refreshData();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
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
    if (this.refreshSubscription) this.refreshSubscription.unsubscribe();
  }

  loadUsers(): void {
    this.isLoadingUsers = true;
    const currentUserId = Number(sessionStorage.getItem("userId"));

    this.userService.getAllUsers().subscribe(users => {
      const cleaned = users
        .filter(u => u.id !== currentUserId)
        .map(u => ({
          ...u,
          imageBase64: u.imageBase64?.startsWith('data:image')
            ? u.imageBase64
            : u.imageBase64 ? `data:image/png;base64,${u.imageBase64}` : 'assets/img/default-avatar.png'
        }));

      this.allUsers = cleaned;
      this.totalUsers = cleaned.length;
      this.activeUsers = cleaned.filter(u => u.active).length;

      this.dataSource.data = cleaned;
      this.applyFilter();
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
}
