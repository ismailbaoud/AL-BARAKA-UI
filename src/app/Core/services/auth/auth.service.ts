import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, BehaviorSubject } from "rxjs";
import { Router } from "@angular/router";
import { tap } from "rxjs/operators";

export interface User {
  id?: string;
  fullName: string;
  role: string;
  email?: string;
  [key: string]: any;
}

export interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private API_URL = "http://localhost:8082/auth";

  private currentUserSubject = new BehaviorSubject<User | null>(this.getUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  private roleRedirectMap: Record<string, string> = {
    ADMIN: "/admin/dashboard",
    CLIENT: "/client/dashboard",
    AGENT_BANCAIRE: "/agent/dashboard",
  };

  constructor(
    private router: Router,
    private http: HttpClient,
  ) {}

  login(fullName: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/login`, { fullName, password })
      .pipe(
        tap((response) => {
          if (response?.token && response?.user) {
            this.saveAuthData(response.token, response.user);
          }
        }),
      );
  }

  register(fullName: string, password: string): Observable<any> {
    return this.http.post(`${this.API_URL}/register`, { fullName, password });
  }

  saveAuthData(token: string, user: User): void {
    if (!token || !user) return;

    try {
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      this.currentUserSubject.next(user);
    } catch (error) {
      return;
    }
  }

  getToken(): string | null {
    try {
      return localStorage.getItem("token");
    } catch (error) {
      return null;
    }
  }

  getUser(): User | null {
    try {
      const userStr = localStorage.getItem("user");
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      return null;
    }
  }

  getRole(): string | null {
    const user = this.getUser();
    return user?.role || null;
  }

  getUserInfo(key: string): any {
    const user = this.getUser();
    return user ? user[key] : null;
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const user = this.getUser();
    return !!(token && user);
  }

  hasRole(role: string): boolean {
    const userRole = this.getRole();
    return userRole === role;
  }

  hasAnyRole(roles: string[]): boolean {
    const userRole = this.getRole();
    return userRole ? roles.includes(userRole) : false;
  }

  logout(): void {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.currentUserSubject.next(null);
      this.router.navigate(["/auth/login"]);
    } catch (error) {
      return;
    }
  }

  redirectBasedOnRole(role?: string): void {
    const userRole = role || this.getRole();

    if (!userRole) {
      this.router.navigateByUrl("/auth/login");
      return;
    }

    const route = this.roleRedirectMap[userRole];

    if (route) {
      this.router.navigateByUrl(route);
    } else {
      this.router.navigateByUrl("/unauthorized");
    }
  }

  getRouteForRole(role: string): string {
    return this.roleRedirectMap[role] || "/unauthorized";
  }

  clearAuthData(): void {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.currentUserSubject.next(null);
    } catch (error) {
      return;
    }
  }

  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const parts = token.split(".");
      if (parts.length !== 3) return false;

      const payload = JSON.parse(atob(parts[1]));

      if (payload.exp) {
        const expirationDate = new Date(payload.exp * 1000);
        const now = new Date();
        return expirationDate > now;
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  refreshUserData(): void {
    const user = this.getUser();
    this.currentUserSubject.next(user);
  }
}
