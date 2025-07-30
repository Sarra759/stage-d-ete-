import { Component, OnInit } from '@angular/core';
import { UserService } from "../../services/user-service.service";
import { User } from "../../models/user";

@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css']
})
export class ProfilComponent implements OnInit {
  user!: User;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    const userId = sessionStorage.getItem('userId');
    if (userId) {
      this.userService.getUserById(+userId).subscribe({
        next: (data) => {
          this.user = data;
          console.log('USER ===>', data);
        },
        error: (err) => {
          console.error('Erreur lors du chargement du profil :', err);
        }
      });
    } else {
      console.warn('Aucun userId trouvé dans sessionStorage.');
    }
  }
}
