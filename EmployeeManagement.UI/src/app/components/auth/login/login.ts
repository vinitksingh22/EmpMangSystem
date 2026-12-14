import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {


  private apiUrl = 'http://localhost:5170/api/Auth';

  showPassword = false;
  errorMessage = '';
  isLoading = false;

  loginForm;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.http.post<any>(
      `${this.apiUrl}/login`,
      this.loginForm.value
    ).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        localStorage.setItem('role', response.user.role);

        if (response.user.role === 'Admin') {
 this.router.navigate(['/admin/dashboard']);

} else if (response.user.role === 'Employee') {

  if (response.user.mustChangePassword === true) {
    this.router.navigate(['/change-password']);
  } else {
    this.router.navigate(['/leave-history']);
  }

} else {
  this.errorMessage = 'Invalid user role.';
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('role');
}

        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message ||
          error.error ||
          'Invalid email or password.';

        this.isLoading = false;
      }
    });
  }
}


