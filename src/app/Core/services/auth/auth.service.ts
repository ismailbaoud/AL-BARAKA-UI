import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private API_URL = 'http://localhost:8082/auth';

  private roleRedirectMap: Record<string, string> = {
    ADMIN: '/admin/dashboard',
    CLIENT: '/client/dashboard',
    AGENT_BANCAIRE: '/agent/dashboard'
  };

  constructor(private router: Router,private http: HttpClient) {}

  login( fullName: string | any, password: string| any ): Observable<any> {
    return this.http.post(`${this.API_URL}/login`, {fullName, password});
  }
  
  register( fullName: string | any, password: string| any ): Observable<any> {
    return this.http.post(`${this.API_URL}/register`, {fullName, password});
  }

  redirectBasedOnRole(role: string) {
    
    const route = this.roleRedirectMap[role];

    if (route) {

      this.router.navigateByUrl(route);
    } else {

      this.router.navigateByUrl('/unauthorized');
    }
  }
  
  saveAuthData(token: string, user: any) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

}
