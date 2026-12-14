
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Department {

  private apiUrl = 'http://localhost:5170/api/Department';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Get all departments
  getDepartments(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  // Create department
  createDepartment(department: any): Observable<any> {
    return this.http.post(this.apiUrl, department, {
      headers: this.getHeaders()
    });
  }

  // Update department
  updateDepartment(id: number, department: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, department, {
      headers: this.getHeaders()
    });
  }

  // Activate / Deactivate department
  updateDepartmentStatus(id: number, isActive: boolean): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, isActive, {
      headers: this.getHeaders()
    });
  }
}
