
import { Component, OnInit } from '@angular/core';

import {
  Attendance as AttendanceService,
  AttendanceRecord,
  EmployeeAttendanceReport
} from '../../../services/attendance';

import { Employee as EmployeeService } from '../../../services/employee';
import { EmployeesI } from '../../../models/employee';

@Component({
  selector: 'app-attendance',
  standalone: false,
  templateUrl: './attendance.html',
  styleUrl: './attendance.css',
})
export class Attendance implements OnInit {

  searchText = '';
  selectedDate = '';

  attendanceRecords: AttendanceRecord[] = [];

  // Pagination
currentPage = 1;
pageSize = 10;
totalCount = 0;
totalPages = 0;

  // Individual employee report
  employees: EmployeesI[] = [];
  selectedEmployeeId: number | null = null;

  selectedView: 'Daily' | 'Weekly' | 'Monthly' = 'Monthly';

  selectedDateForReport = new Date().toISOString().substring(0, 10);
  selectedMonth = new Date().toISOString().substring(0, 7);

  employeeReport: EmployeeAttendanceReport | null = null;

  reportLoading = false;
  reportError = '';

  loading = true;
  errorMessage = '';

  constructor(
    private attendanceService: AttendanceService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.loadAttendance();
    this.loadEmployees();
  }

  // Load all attendance records
 loadAttendance(): void {
  this.attendanceService.getAllAttendance(this.currentPage, this.pageSize)
    .subscribe({
      next: (response) => {
        this.attendanceRecords = response.items;
        this.totalCount = response.totalCount;
        this.totalPages = response.totalPages;
        this.currentPage = response.page;
        this.loading = false;
      },
      error: (error) => {
        console.error('Attendance Error:', error);
        this.errorMessage = 'Unable to load attendance records.';
        this.loading = false;
      }
    });
}

  // Load employees for dropdown
  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (response: EmployeesI[]) => {
        this.employees = response.filter(employee => employee.id > 0);
      },
      error: (error) => {
        console.error('Employee Error:', error);
        this.reportError = 'Unable to load employees.';
      }
    });
  }

  // Change report view
  onReportViewChange(): void {
    if (this.selectedEmployeeId !== null) {
      this.loadEmployeeReport();
    }
  }

  // Load individual employee report
  loadEmployeeReport(): void {
    if (this.selectedEmployeeId === null) {
      this.employeeReport = null;
      return;
    }

    const { startDate, endDate } = this.getReportDateRange();

    this.reportLoading = true;
    this.reportError = '';
    this.employeeReport = null;

    this.attendanceService.getEmployeeAttendanceReport(
      this.selectedEmployeeId,
      startDate,
      endDate
    ).subscribe({
      next: (response) => {
        this.employeeReport = response;
        this.reportLoading = false;
      },
      error: (error) => {
        console.error('Employee Attendance Report Error:', error);
        this.reportError = 'Unable to load employee attendance report.';
        this.reportLoading = false;
      }
    });
  }

  // Calculate daily, weekly and monthly date range
  getReportDateRange(): { startDate: string; endDate: string } {

    if (this.selectedView === 'Daily') {
      return {
        startDate: this.selectedDateForReport,
        endDate: this.selectedDateForReport
      };
    }

    if (this.selectedView === 'Weekly') {
      const date = new Date(`${this.selectedDateForReport}T00:00:00`);

      const day = date.getDay();
      const difference = day === 0 ? -6 : 1 - day;

      const monday = new Date(date);
      monday.setDate(date.getDate() + difference);

      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      return {
        startDate: this.formatDate(monday),
        endDate: this.formatDate(sunday)
      };
    }

    const [year, month] = this.selectedMonth.split('-').map(Number);

    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    return {
      startDate: this.formatDate(firstDay),
      endDate: this.formatDate(lastDay)
    };
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Existing table search and date filter
 
    get filteredAttendance(): AttendanceRecord[] {
  const records = this.attendanceRecords ?? [];

  return records.filter(record => {
    const matchesSearch =
      !this.searchText ||
      record.employeeName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
      record.employeeCode?.toLowerCase().includes(this.searchText.toLowerCase()) ||
      record.department?.toLowerCase().includes(this.searchText.toLowerCase());

    const matchesDate =
      !this.selectedDate ||
      record.attendanceDate?.substring(0, 10) === this.selectedDate;

    return matchesSearch && matchesDate;
  });
}

  previousPage(): void {
  if (this.currentPage > 1) {
    this.currentPage--;
    this.loadAttendance();
  }
}

nextPage(): void {
  if (this.currentPage < this.totalPages) {
    this.currentPage++;
    this.loadAttendance();
  }
}
}
