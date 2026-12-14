import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Leave {
  
  private apiUrl= 'http://localhost:5170/api/Leave';

  constructor(private http:HttpClient){}

  private getHeaders():HttpHeaders{
    const token=localStorage.getItem('token');

    return new HttpHeaders({
      Authorization:`Bearer ${token}`
    })
  }

    applyLeave(leave: any): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/apply`,
      leave,
      { headers: this.getHeaders() }
    );
  }
 
  getMyLeaves():Observable<any>{
    return this.http.get(
      `${this.apiUrl}/my-leaves`,
      {headers:this.getHeaders()}
    );
  }
  
    getPendingLeaves(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/pending`,
      { headers: this.getHeaders() }
    );
  }

 
updateLeaveStatus(id: number, status: string): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/update-status/${id}`,
    JSON.stringify(status),
    {
      headers: this.getHeaders().set(
        'Content-Type',
        'application/json'
      )
    }
  );
}

   
}
