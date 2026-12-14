
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AttendanceRecord {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  attendanceDate: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: string;
  workingHours: number;
}

export interface AttendanceSummary {
  totalEmployees: number;
  checkedInToday: number;
  notCheckedInToday: number;
}

// Individual employee report response
export interface EmployeeAttendanceReport {
  employee: {
    id: number;
    fullName: string;
    employeeCode: string;
    email: string;
  };

  summary: {
    totalRecords: number;
    presentDays: number;
    lateDays: number;
    totalWorkingHours: number;
  };

  attendanceRecords: {
    id: number;
    employeeId: number;
    employeeName: string;
    employeeCode: string;
    attendanceDate: string;
    checkInTime: string | null;
    checkOutTime: string | null;
    status: string;
    workingHours: number;
  }[];
}

 export interface PaginatedAttendanceResponse {
  items: AttendanceRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class Attendance {
  private apiUrl = 'http://localhost:5170/api/Attendance';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getAttendanceSummary(): Observable<AttendanceSummary> {
    return this.http.get<AttendanceSummary>(
      `${this.apiUrl}/summary`,
      { headers: this.getHeaders() }
    );
  }

  getAllAttendance(
  page: number = 1,
  pageSize: number = 10
): Observable<PaginatedAttendanceResponse> {
  return this.http.get<PaginatedAttendanceResponse>(
    `${this.apiUrl}/all`,
    {
      headers: this.getHeaders(),
      params: {
        page: page.toString(),
        pageSize: pageSize.toString()
      }
    }
  );
}

  // Individual employee attendance report
  getEmployeeAttendanceReport(
    employeeId: number,
    startDate: string,
    endDate: string
  ): Observable<EmployeeAttendanceReport> {
    return this.http.get<EmployeeAttendanceReport>(
      `${this.apiUrl}/employee-report/${employeeId}`,
      {
        headers: this.getHeaders(),
        params: {
          startDate,
          endDate
        }
      }
    );
  } 

  checkIn(): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/check-in`,
      {},
      { headers: this.getHeaders() }
    );
  }

  checkOut(): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/check-out`,
      {},
      { headers: this.getHeaders() }
    );
  }

  getMyAttendance(
    startDate: string,
    endDate: string
  ): Observable<AttendanceRecord[]> {
    return this.http.get<AttendanceRecord[]>(
      `${this.apiUrl}/my-attendance`,
      {
        headers: this.getHeaders(),
        params: {
          startDate,
          endDate
        }
      }
    );
  }
}
