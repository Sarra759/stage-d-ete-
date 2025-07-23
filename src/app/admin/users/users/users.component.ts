import { Component } from '@angular/core';
import {UserService,UserInfoDTO} from "../../../services/user-service.service";

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent {

  users: UserInfoDTO[] = [];
  currentUserId!: number;
  searchTerm: string = '';
  filteredUsers: UserInfoDTO[] = [];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    const userStr = sessionStorage.getItem('userId'); // ou 'admin_user' selon ta clé
    if (userStr) {
      const currentUser = JSON.parse(userStr);
      this.currentUserId = currentUser.id;

      this.userService.getAllUsers().subscribe({
        next: (data) => {
          // ✅ Exclure l'utilisateur connecté + tous les admins
          // @ts-ignore
          this.users = data.filter(u =>
            u.id !== this.currentUserId && u.role.toUpperCase() !== 'ADMIN'
          );
          this.filteredUsers = this.users;
        },
        error: (err) => alert('Erreur de chargement : ' + err.message)
      });
    } else {
      alert('Utilisateur non connecté');
    }
  }

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUserById(id).subscribe({
        next: () => this.users = this.users.filter(u => u.id !== id),
        error: err => {
          alert('Error while deleting user: ' + err.message);
          console.error(err);
        }
      });
    }
  }
  filterUsers(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredUsers = this.users.filter(user =>
      user.name?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    );
  }


}
