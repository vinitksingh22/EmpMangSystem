import { Component } from '@angular/core';
import { Leave } from '../../../services/leave';
import { Auth } from '../../../services/auth';

@Component({
  selector: 'app-leave-history',
  standalone: false,
  templateUrl: './leave-history.html',
  styleUrl: './leave-history.css',
})
export class LeaveHistory {


  leaves: any[] = [];
  errorMessage = '';

  constructor(private leaveService: Leave, public authService:Auth) {}

  ngOnInit(): void {
    this.loadMyLeaves();
  }

  loadMyLeaves(): void {
    this.leaveService.getMyLeaves().subscribe({
      next: (response) => {
        this.leaves = response;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load leave history.';
      }
    });
  }
}