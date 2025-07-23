import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent {
  userName: string = '';
  userImage: string = '';
    constructor(private router: Router) {}

  ngOnInit(): void {
    this.userName = sessionStorage.getItem('name') || 'Utilisateur';
    this.userImage = sessionStorage.getItem('imageBase64') || '';
  }
  logout(): void {
    sessionStorage.clear(); // supprime les données de session
    this.router.navigate(['/login']); // redirige vers la page de login
  }
}
