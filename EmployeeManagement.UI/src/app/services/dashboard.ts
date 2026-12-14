import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';
export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  pendingLeaves: number;
}

 export interface RecentLeave {
  leaveId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  startDate: string;
  endDate: string;
  status: string;
  reason: string;
  appliedOn: string;
}
 
@Injectable({
  providedIn: 'root',
})
export class Dashboard {
  
  private apiUrl = 'http://localhost:5170/api/Dashboard';

  constructor(private http: HttpClient , 
  ) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(
      `${this.apiUrl}/stats`,
      { headers: this.getHeaders() }
    );
  }

  getRecentLeaves():Observable<RecentLeave[]>{

    return this.http.get<RecentLeave[]>(
      `${this.apiUrl}/recent-leaves`,
      {headers:this.getHeaders()}
    );

  }

}
