
import { Component, OnInit } from '@angular/core';
import { Dashboard as DashboardService, DashboardStats, RecentLeave } from '../../../services/dashboard';
import { Attendance, AttendanceSummary } from '../../../services/attendance';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  today = new Date();

  totalEmployees = 0;
  activeEmployees = 0;
  pendingLeaves = 0;

  presentToday = 0;

  loading = true;
  errorMessage = '';

    recentLeaves: RecentLeave[] = [];


  constructor(private dashboardService: DashboardService, private attendanceService:Attendance) {}

  ngOnInit(): void {
    this.loadDashboardStats();
    this.loadRecentLeaves();
    this.loadAttendanceSummary();
  }

  loadDashboardStats(): void {
    this.dashboardService.getDashboardStats().subscribe({

      next: (response: DashboardStats) => {
        this.totalEmployees = response.totalEmployees;
        this.activeEmployees = response.activeEmployees;
        this.pendingLeaves = response.pendingLeaves;

        this.loading = false;
      },

      error: (error) => {
        console.error('Dashboard API Error:', error);

        this.errorMessage = 'Unable to load dashboard statistics.';
        this.loading = false;
      }

    });
  }
  loadRecentLeaves(): void {
    this.dashboardService.getRecentLeaves().subscribe({
      next: (response: RecentLeave[]) => {
        this.recentLeaves = response;
      },
      error: (error) => {
        console.error('Recent Leaves Error:', error);
      }
    });
  }
  loadAttendanceSummary(): void {
  this.attendanceService.getAttendanceSummary().subscribe({
    next: (response: AttendanceSummary) => {
      this.presentToday = response.checkedInToday;
    },
    error: (error) => {
      console.error('Attendance Summary Error:', error);
    }
  });
}
}
