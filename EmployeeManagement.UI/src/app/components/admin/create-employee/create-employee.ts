
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Auth } from '../../../services/auth';
import { Department } from '../../../services/department';

@Component({
  selector: 'app-create-employee',
  standalone: false,
  templateUrl: './create-employee.html',
  styleUrl: './create-employee.css',
})
export class CreateEmployee {

  private apiUrl = 'http://localhost:5170/api/Auth';

  managers: any[] = [];
  departments: any[] = [];

  successMessage = '';
  errorMessage = '';
  isLoading = false;
  showPassword = false;
  generatedEmployeeCode = '';

  employeeForm;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private departmentService: Department,
    public authServices: Auth
  ) {
    this.employeeForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],

      phoneNumber: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]],

      department: ['', Validators.required],
      designation: ['', Validators.required],
      dateOfJoining: ['', Validators.required],
      employmentType: ['Full-time', Validators.required],
      salary: [0, [Validators.required, Validators.min(0)]],
      reportingManagerId: [null],

      password: ['', [
        Validators.required,
        Validators.minLength(8)
      ]],

      confirmPassword: ['', Validators.required]
    });

    this.loadManagers();
    this.loadDepartments();
  }

  // Load active departments
  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (response) => {
        this.departments = response.filter(
          (department: any) => department.isActive
        );
      },
      error: (error) => {
        console.error('Unable to load departments:', error);
        this.errorMessage = 'Unable to load departments.';
      }
    });
  }

  // Create Employee
  createEmployee(): void {

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const formValue = this.employeeForm.getRawValue();

    if (formValue.password !== formValue.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please login as Admin.';
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    const selectedDepartment = this.departments.find(
  d => d.id === Number(formValue.department)
);

if (!selectedDepartment) {
  this.errorMessage = 'Please select a valid department.';
  return;
}

const requestData = {
  ...formValue,
  department: selectedDepartment.departmentName,
  departmentId: selectedDepartment.id,
  reportingManagerId: formValue.reportingManagerId || null
};

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.http.post<any>(
      `${this.apiUrl}/register`,
      requestData,
      { headers }
    ).subscribe({
      next: (response) => {

        this.successMessage =
          response.message || 'Employee created successfully!';

        this.generatedEmployeeCode = response.employeeId;

        this.employeeForm.reset({
          fullName: '',
          email: '',
          phoneNumber: '',
          department: '',
          designation: '',
          dateOfJoining: '',
          employmentType: 'Full-time',
          salary: 0,
          reportingManagerId: null,
          password: '',
          confirmPassword: ''
        });

        this.isLoading = false;
      },

      error: (error) => {
        this.errorMessage =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message || 'Unable to create employee account.';

        this.isLoading = false;
      }
    });
  }

  // Load Reporting Managers
  loadManagers(): void {
    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please login as Admin.';
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any[]>(
      'http://localhost:5170/api/Employee',
      { headers }
    ).subscribe({
      next: (response) => {
        this.managers = response;
      },
      error: (error) => {
        console.error('Unable to load employees:', error);
        this.errorMessage = 'Unable to load reporting managers.';
      }
    });
  }
}
