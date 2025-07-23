import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router'; // ✅ Ajouté
@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent {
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