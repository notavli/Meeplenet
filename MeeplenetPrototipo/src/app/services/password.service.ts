import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PasswordService {
  private API_URL = 'http://localhost:8000/api/';
  
  constructor(private http: HttpClient) { }
  requestReset(email: string): Observable<any> {
    return this.http.post(`${this.API_URL}forgot-password`, { email });
  }

  resetPassword(data: {
    email: string,
    token: string,
    password: string,
    password_confirmation: string
  }): Observable<any> {
    return this.http.post(`${this.API_URL}reset-password`, data);
  }
}
