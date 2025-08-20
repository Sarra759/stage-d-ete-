import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const userRole = sessionStorage.getItem('role');
    const allowedRoles = route.data['roles'] as string[];

    if (userRole && allowedRoles.includes(userRole)) {
      return true; // ✅ autorisé
    }

    this.router.navigate(['/login']);
    return false;
  }
}
