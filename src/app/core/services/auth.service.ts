import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
 
@Injectable({ providedIn: 'root' })
export class AuthService {
 
  private apiUrl = 'https://localhost:7123/api/auth';
 
  constructor(private http: HttpClient) {}
 
  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }
 
  login(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data);
  }
 
  saveSession(response: any): void {
    let userData = null;
 
    if (response?.token) {
      userData = response;
    } else if (response?.data?.token) {
      userData = response.data;
    } else {
      console.error('Unexpected login response format:', response);
      return;
    }
 
    // Always store role as lowercase to prevent guard mismatches
    const role = (userData.role || '').toLowerCase().trim();
 
    localStorage.setItem('token', userData.token);
    localStorage.setItem('userID', String(userData.userID || userData.userId || 0));
    localStorage.setItem('name', userData.name || '');
    localStorage.setItem('email', userData.email || '');
    localStorage.setItem('role', role);
 
    console.log('Session saved — role:', role, '| userID:', userData.userID);
  }
 
  getToken(): string | null  { return localStorage.getItem('token'); }
  getRole(): string | null   { return localStorage.getItem('role'); }
  getName(): string | null   { return localStorage.getItem('name'); }
  getEmail(): string | null  { return localStorage.getItem('email'); }
  getUserID(): number        { return parseInt(localStorage.getItem('userID') || '0'); }
  isLoggedIn(): boolean      { return !!this.getToken(); }
 
  logout(): void {
    localStorage.clear();
  }
}