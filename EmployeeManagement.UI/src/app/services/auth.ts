import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  

   constructor(private router: Router) {}

  // Check whether user is logged in
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  // Get logged-in user details
  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // Get current user role
  getRole(): string | null {
    return localStorage.getItem('role');
  }

  // Logout user
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');

    this.router.navigate(['/']);
  }

}
