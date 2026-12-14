import { Component } from '@angular/core';
import { Leave } from '../../../services/leave';
import { Auth } from '../../../services/auth';

@Component({
  selector: 'app-pending-leaves',
  standalone: false,
  templateUrl: './pending-leaves.html',
  styleUrl: './pending-leaves.css',
})
export class PendingLeaves {
 leaves: any[] = [];
  errorMessage = '';
  successMessage = '';

  constructor(private leaveService: Leave ,
    public authService:Auth
  ) {}

  ngOnInit(): void {
    this.loadPendingLeaves();
  }

  loadPendingLeaves(): void {
    this.leaveService.getPendingLeaves().subscribe({
      next: (response) => {
        this.leaves = response;
        this.errorMessage = '';
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load pending leaves.';
      }
    });
  }

  updateStatus(id: number, status: string): void {
    this.successMessage = '';
    this.errorMessage = '';

    this.leaveService.updateLeaveStatus(id, status).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.loadPendingLeaves();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update leave status.';
      }
    });
  }
}
