import { Component } from '@angular/core';
import { Employee, MyComProfile } from '../../../services/employee';
@Component({
  selector: 'app-my-profile',
  standalone: false,
  templateUrl: './my-profile.html',
  styleUrl: './my-profile.css',
})
export class MyProfile {

  profile: MyComProfile | null=null;

  loading=true;
  errorMessage="";

  constructor(private employeeService:Employee){}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.employeeService.getMyProfile().subscribe({
      next: (response) => {
        this.profile = response;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error || 'Unable to load profile. Please try again.';
      }
    });
  }
}
