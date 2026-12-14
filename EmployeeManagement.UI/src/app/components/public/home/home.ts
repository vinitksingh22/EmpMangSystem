import { Component } from '@angular/core';
import { Auth } from '../../../services/auth';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

    profileMenuOpen = false;
 

  constructor(public authService:Auth){}

  get user(){
    return this.authService.getUser();
  }

  get isLoggedIn():boolean{
    return this.authService.isLoggedIn();
  }

  get role():string | null{
    return this.authService.getRole();
  }



toggleProfileMenu(): void {
  this.profileMenuOpen = !this.profileMenuOpen;
}

}
