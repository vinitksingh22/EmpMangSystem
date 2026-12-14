
import { Component, OnInit } from '@angular/core';
import { Attendance, AttendanceRecord } from '../../../services/attendance';

type AttendanceView = 'Daily' | 'Weekly' | 'Monthly';

@Component({
  selector: 'app-emp-attendance',
  standalone: false,
  templateUrl: './emp-attendance.html',
  styleUrl: './emp-attendance.css',
})
export class EmpAttendance implements OnInit {

  attendanceRecords: AttendanceRecord[] = [];

  loading = true;
  actionLoading = false;

  errorMessage = '';
  successMessage = '';

  today = this.getLocalDate();

  selectedView: AttendanceView = 'Monthly';
  selectedDate = this.today;
  selectedMonth = this.today.substring(0, 7);

  todayRecord: AttendanceRecord | undefined;

  constructor(private attendanceService: Attendance) {}

  ngOnInit(): void {
    this.loadMyAttendance();
  }

  // Get local date in YYYY-MM-DD format
  getLocalDate(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  get hasCheckedIn(): boolean {
    return !!this.todayRecord?.checkInTime;
  }

  get hasCheckedOut(): boolean {
    return !!this.todayRecord?.checkOutTime;
  }

  // Calculate selected date range
  getDateRange(): { startDate: string; endDate: string } {

    if (this.selectedView === 'Daily') {
      return {
        startDate: this.selectedDate,
        endDate: this.selectedDate
      };
    }

    if (this.selectedView === 'Weekly') {
      const date = new Date(`${this.selectedDate}T00:00:00`);

      const day = date.getDay();
      const difference = day === 0 ? -6 : 1 - day;

      const monday = new Date(date);
      monday.setDate(date.getDate() + difference);

      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      return {
        startDate: this.getLocalDate(monday),
        endDate: this.getLocalDate(sunday)
      };
    }

    const [year, month] = this.selectedMonth.split('-').map(Number);

    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    return {
      startDate: this.getLocalDate(firstDay),
      endDate: this.getLocalDate(lastDay)
    };
  }

  // Load attendance according to selected view
  loadMyAttendance(): void {
    this.loading = true;
    this.errorMessage = '';

    const range = this.getDateRange();

    this.attendanceService.getMyAttendance(
      range.startDate,
      range.endDate
    ).subscribe({
      next: (response: AttendanceRecord[]) => {
        this.attendanceRecords = response;

        this.loading = false;

        if (this.selectedView === 'Monthly' &&
            this.selectedMonth === this.today.substring(0, 7)) {
          this.updateTodayRecord(response);
        }
      },
      error: (error: any) => {
        console.error('Attendance History Error:', error);
        this.errorMessage = 'Unable to load attendance history.';
        this.loading = false;
      }
    });
  }

  // Change view
  onViewChange(): void {
    this.loadMyAttendance();
  }

  onDateChange(): void {
    this.loadMyAttendance();
  }

  onMonthChange(): void {
    this.loadMyAttendance();
  }

  // Find today's attendance separately
  updateTodayRecord(records: AttendanceRecord[]): void {
    this.todayRecord = records.find(record =>
      record.attendanceDate.substring(0, 10) === this.today
    );
  }

  // Refresh today's attendance after an action
  refreshTodayAttendance(): void {
    const startDate = `${this.today.substring(0, 7)}-01`;

    const [year, month] = this.today.substring(0, 7).split('-').map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${this.today.substring(0, 7)}-${String(lastDay).padStart(2, '0')}`;

    this.attendanceService.getMyAttendance(
      startDate,
      endDate
    ).subscribe({
      next: (response: AttendanceRecord[]) => {
        this.updateTodayRecord(response);

        if (
          this.selectedView === 'Monthly' &&
          this.selectedMonth === this.today.substring(0, 7)
        ) {
          this.attendanceRecords = response;
        }

        this.loadMyAttendance();
      }
    });
  }

  // Employee Check In
  checkIn(): void {
    if (this.actionLoading || this.hasCheckedIn) return;

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.attendanceService.checkIn().subscribe({
      next: (response: any) => {
        this.successMessage = response.message || 'Check-in successful.';
        this.actionLoading = false;
        this.refreshTodayAttendance();
      },
      error: (error: any) => {
        this.errorMessage =
          error.error || 'Unable to check in. Please try again.';
        this.actionLoading = false;
      }
    });
  }

  // Employee Check Out
  checkOut(): void {
    if (
      this.actionLoading ||
      !this.hasCheckedIn ||
      this.hasCheckedOut
    ) return;

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.attendanceService.checkOut().subscribe({
      next: (response: any) => {
        this.successMessage = response.message || 'Check-out successful.';
        this.actionLoading = false;
        this.refreshTodayAttendance();
      },
      error: (error: any) => {
        this.errorMessage =
          error.error || 'Unable to check out. Please try again.';
        this.actionLoading = false;
      }
    });
  }

  // Present days: Present and Late both count as attended
  get totalPresentDays(): number {
    return this.attendanceRecords.filter(record =>
      ['present', 'late'].includes(record.status.toLowerCase())
    ).length;
  }

  get totalLateDays(): number {
    return this.attendanceRecords.filter(record =>
      record.status.toLowerCase() === 'late'
    ).length;
  }

  get totalWorkingHours(): number {
    return this.attendanceRecords.reduce(
      (total, record) => total + (record.workingHours || 0),
      0
    );
  }

  formatWorkingHours(hours: number): string {
    const totalMinutes = Math.round(hours * 60);
    const wholeHours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${wholeHours}h ${minutes}m`;
  }

  formatTime(value: string | null): string {
    if (!value) return '--:--';

    return new Date(value).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }
}
