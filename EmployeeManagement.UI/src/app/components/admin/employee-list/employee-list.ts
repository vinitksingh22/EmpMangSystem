
import { Component, OnInit } from '@angular/core';
import { Employee } from '../../../services/employee';
import { Auth } from '../../../services/auth';
import { Department } from '../../../services/department';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-employee-list',
  standalone: false,
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
})
export class EmployeeList implements OnInit {

  employees: any[] = [];
  departments: any[] = [];

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  searchTerm = '';

  showEditForm = false;

  // Pagination
  currentPage = 1;
  pageSize = 10;

  editEmployee: any = {
    id: 0,
    fullName: '',
    email: '',
    phoneNumber: '',
    departmentId: null,
    designation: '',
    salary: 0,
    employmentType: 'Full-time'
  };

  constructor(
    private employeeService: Employee,
    private departmentService: Department,
    public authServices: Auth,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.loadDepartments();
  }

  // ==========================================
  // LOAD EMPLOYEES
  // ==========================================

  loadEmployees(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.getEmployees().subscribe({
      next: (response) => {
        this.employees = response ?? [];
        this.currentPage = 1;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Unable to load employees:', error);
        this.errorMessage = 'Unable to load employees. Please try again.';
        this.isLoading = false;
      }
    });
  }

  // ==========================================
  // LOAD ACTIVE DEPARTMENTS
  // ==========================================

  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (response) => {
        this.departments = (response ?? []).filter(
          (department: any) => department.isActive
        );
      },
      error: (error) => {
        console.error('Unable to load departments:', error);
      }
    });
  }

  // ==========================================
  // SEARCH EMPLOYEES
  // ==========================================

  get filteredEmployees(): any[] {
    const search = (this.searchTerm ?? '').toLowerCase().trim();

    if (!search) {
      return this.employees ?? [];
    }

    return (this.employees ?? []).filter(employee =>
      employee.fullName?.toLowerCase().includes(search) ||
      employee.email?.toLowerCase().includes(search) ||
      employee.employeeCode?.toLowerCase().includes(search) ||
      employee.departmentName?.toLowerCase().includes(search)
    );
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  get totalEmployees(): number {
    return this.filteredEmployees.length;
  }

  get totalPages(): number {
    return Math.ceil(this.totalEmployees / this.pageSize);
  }

  get paginatedEmployees(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredEmployees.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  changePageSize(): void {
    this.currentPage = 1;
  }

  // ==========================================
  // OPEN EDIT POPUP
  // ==========================================

  openEditForm(employee: any): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.editEmployee = {
      id: employee.id,
      fullName: employee.fullName,
      email: employee.email,
      phoneNumber: employee.phoneNumber,
      departmentId: employee.departmentId,
      designation: employee.designation,
      salary: employee.salary,
      employmentType: employee.employmentType
    };

    this.showEditForm = true;
  }

  closeEditForm(): void {
    this.showEditForm = false;
  }

  // ==========================================
  // UPDATE EMPLOYEE
  // ==========================================

  updateEmployee(): void {

    if (
      !this.editEmployee.fullName?.trim() ||
      !this.editEmployee.email?.trim() ||
      !this.editEmployee.phoneNumber?.trim() ||
      !this.editEmployee.designation?.trim() ||
      !this.editEmployee.departmentId ||
      this.editEmployee.salary < 0
    ) {
      alert('Please fill all required fields correctly.');
      return;
    }

    const selectedDepartment = this.departments.find(
      d => d.id === Number(this.editEmployee.departmentId)
    );

    if (!selectedDepartment) {
      alert('Please select a valid active department.');
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again as Admin.');
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    const requestData = {
      ...this.editEmployee,
      departmentId: selectedDepartment.id,
      department: selectedDepartment.departmentName
    };

    this.isSaving = true;

    this.http.put<any>(
      `http://localhost:5170/api/Employee/${this.editEmployee.id}`,
      requestData,
      { headers }
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message ||
          'Employee updated successfully.';

        this.isSaving = false;
        this.showEditForm = false;
        this.loadEmployees();
      },
      error: (error) => {
        console.error('Employee update failed:', error);
        this.isSaving = false;

        if (error.status === 401) {
          alert('Session expired. Please login again.');
        } else if (error.status === 403) {
          alert('Only Admin can update employees.');
        } else {
          alert(
            typeof error.error === 'string'
              ? error.error
              : error.error?.message || 'Unable to update employee.'
          );
        }
      }
    });
  }

  // ==========================================
  // BLOCK / UNBLOCK EMPLOYEE
  // ==========================================

  updateEmployeeStatus(employee: any, isActive: boolean): void {
    const action = isActive ? 'unblock' : 'block';

    if (!confirm(`Are you sure you want to ${action} ${employee.fullName}?`)) {
      return;
    }

    this.employeeService.updateEmployeeStatus(employee.id, isActive)
      .subscribe({
        next: (response: any) => {
          employee.isActive = isActive;
          alert(response.message);
        },
        error: (error) => {
          console.error(error);
          alert('Unable to update employee status.');
        }
      });
  }

  // ==========================================
  // RESET EMPLOYEE PASSWORD
  // ==========================================

  resetEmployeePassword(employee: any): void {

    if (!employee.userId) {
      alert('User account not found for this employee.');
      return;
    }

    const temporaryPassword = prompt(
      `Enter a temporary password for ${employee.fullName}:`
    );

    if (temporaryPassword === null) {
      return;
    }

    if (temporaryPassword.length < 8) {
      alert('Password must contain at least 8 characters.');
      return;
    }

    if (!confirm(`Reset password for ${employee.fullName}?`)) {
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please login again as Admin.');
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    this.http.put<any>(
      `http://localhost:5170/api/Auth/reset-password/${employee.userId}`,
      JSON.stringify(temporaryPassword),
      { headers }
    ).subscribe({
      next: (response) => {
        alert(response.message);
      },
      error: (error) => {
        console.error('Password reset failed:', error);
        alert('Unable to reset employee password.');
      }
    });
  }
}
