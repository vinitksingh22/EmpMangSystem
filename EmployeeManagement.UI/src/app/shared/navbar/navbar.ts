
import { Component, OnDestroy } from '@angular/core';
import { Auth } from '../../services/auth';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnDestroy {

  profileMenuOpen = false;
  private navigationSubscription: Subscription;

  constructor(
    public authServices: Auth,
    private router: Router
  ) {
    // Close profile menu whenever navigation completes
    this.navigationSubscription = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.profileMenuOpen = false;
      });
  }

  get user() {
    return this.authServices.getUser();
  }

  get role(): string | null {
    return this.authServices.getRole();
  }

  get isLoggedIn(): boolean {
    return this.authServices.isLoggedIn();
  }

  toggleProfileMenu(): void {
    this.profileMenuOpen = !this.profileMenuOpen;
  }

  closeProfileMenu(): void {
    this.profileMenuOpen = false;
  }

  ngOnDestroy(): void {
    this.navigationSubscription.unsubscribe();
  }
}
