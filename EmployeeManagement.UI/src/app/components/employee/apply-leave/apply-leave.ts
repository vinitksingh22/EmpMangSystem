import { Component } from '@angular/core';
import { Leave } from '../../../services/leave';
import { Auth } from '../../../services/auth';

@Component({
  selector: 'app-apply-leave',
  standalone: false,
  templateUrl: './apply-leave.html',
  styleUrl: './apply-leave.css',
})
export class ApplyLeave {


  leave={
    reason:'',
    startDate:'',
    endDate:'',
  }

   message = '';
  errorMessage = '';

  constructor(private leaveService: Leave , 
     public authService: Auth
  ) {}

  applyLeave() {
    this.message = '';
    this.errorMessage = '';

    this.leaveService.applyLeave(this.leave).subscribe({
      next: (response) => {
        this.message = response.message;

        this.leave = {
          reason: '',
          startDate: '',
          endDate: ''
        };
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || error.error || 'Failed to apply for leave.';
      }
    });
  }

}
