import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EmployeesI } from '../models/employee';

 export interface MyComProfile {
  fullName: string;
  email: string;
  role: string;
  employeeCode: string | null;
  department: string | null;
  designation: string | null;
  phoneNumber: string | null;
  dateOfJoining: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class Employee {
 
  private apiUrl = 'http://localhost:5170/api/employee';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getEmployees(): Observable<EmployeesI[]> {
    return this.http.get<EmployeesI[]>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }
  updateEmployeeStatus(id: number, isActive: boolean): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/${id}/status`,
    isActive,
    { headers: this.getHeaders() }
  );
}

getMyProfile(): Observable<MyComProfile> {
  return this.http.get<MyComProfile>(
    `${this.apiUrl}/my-profile`,
    { headers: this.getHeaders() }
  );
}
}
