import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-password',
  standalone: false,
  templateUrl: './change-password.html',
  styleUrl: './change-password.css',
})
export class ChangePassword {
   private apiUrl = 'http://localhost:5170/api/Auth';

  errorMessage = '';
  successMessage = '';
  isLoading = false;

  changePasswordForm;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    });
  }

  changePassword(): void {
    if (this.changePasswordForm.invalid) {
      this.changePasswordForm.markAllAsTouched();
      return;
    }

    const { newPassword, confirmPassword } =
      this.changePasswordForm.value;

    if (newPassword !== confirmPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      return;
    }

    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.http.put<any>(
      `${this.apiUrl}/change-password`,
      this.changePasswordForm.value,
      { headers }
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message;

        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.mustChangePassword = false;
        localStorage.setItem('user', JSON.stringify(user));

        this.isLoading = false;

        setTimeout(() => {
          this.router.navigate(['/leave-history']);
        }, 1000);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          error.error ||
          'Unable to change password. Please try again.';

        this.isLoading = false;
      }
    });
  }
}
