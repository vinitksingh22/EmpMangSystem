
import { Component, OnInit } from '@angular/core';
import { Department } from '../../../services/department';

@Component({
  selector: 'app-department-management',
  standalone: false,
  templateUrl: './department-management.html',
  styleUrl: './department-management.css'
})
export class DepartmentManagement implements OnInit {

  departments: any[] = [];

  loading = false;
  saving = false;
  errorMessage = '';

  // Form properties
  showForm = false;
  isEditMode = false;
  selectedDepartmentId: number | null = null;

  departmentName = '';
  description = '';
  formError = '';

  constructor(private departmentService: Department) {}

  ngOnInit(): void {
    this.loadDepartments();
  }

  // Load departments
  loadDepartments(): void {
    this.loading = true;
    this.errorMessage = '';

    this.departmentService.getDepartments().subscribe({
      next: (response) => {
        this.departments = response;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Unable to load departments.';
        this.loading = false;
        console.error(error);
      }
    });
  }

  // Open Add Form
  openAddForm(): void {
    this.showForm = true;
    this.isEditMode = false;
    this.selectedDepartmentId = null;

    this.departmentName = '';
    this.description = '';
    this.formError = '';
  }

  // Open Edit Form
  openEditForm(department: any): void {
    this.showForm = true;
    this.isEditMode = true;

    this.selectedDepartmentId = department.id;
    this.departmentName = department.departmentName;
    this.description = department.description || '';

    this.formError = '';
  }

  // Close Form
  closeForm(): void {
    if (this.saving) return;

    this.showForm = false;
    this.formError = '';
  }

  // Save or Update Department
  saveDepartment(): void {

    if (!this.departmentName.trim()) {
      this.formError = 'Department name is required.';
      return;
    }

    const department = {
      departmentName: this.departmentName.trim(),
      description: this.description.trim()
    };

    this.saving = true;
    this.formError = '';

    if (this.isEditMode && this.selectedDepartmentId !== null) {

      this.departmentService.updateDepartment(
        this.selectedDepartmentId,
        department
      ).subscribe({
        next: (response) => {
          alert(response.message || 'Department updated successfully.');

          this.saving = false;
          this.showForm = false;
          this.loadDepartments();
        },
        error: (error) => {
          this.saving = false;
          this.formError = error.error?.title ||
            error.error?.message ||
            error.error ||
            'Unable to update department.';
        }
      });

    } else {

      this.departmentService.createDepartment(department).subscribe({
        next: (response) => {
          alert(response.message || 'Department created successfully.');

          this.saving = false;
          this.showForm = false;
          this.loadDepartments();
        },
        error: (error) => {
          this.saving = false;
          this.formError = error.error?.title ||
            error.error?.message ||
            error.error ||
            'Unable to create department.';
        }
      });
    }
  }

  // Activate / Deactivate Department
  toggleDepartmentStatus(department: any): void {

    const newStatus = !department.isActive;

    const action = newStatus ? 'activate' : 'deactivate';

    const confirmed = confirm(
      `Are you sure you want to ${action} ${department.departmentName}?`
    );

    if (!confirmed) return;

    this.departmentService.updateDepartmentStatus(
      department.id,
      newStatus
    ).subscribe({
      next: (response) => {
        alert(response.message);
        this.loadDepartments();
      },
      error: (error) => {
        alert(error.error?.message ||
          error.error ||
          'Unable to update department status.');
      }
    });
  }
}
