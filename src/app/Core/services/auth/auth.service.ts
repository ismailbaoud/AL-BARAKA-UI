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

  // Observable for current user state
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

  /**
   * Login user with credentials
   */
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

  /**
   * Register new user
   */
  register(fullName: string, password: string): Observable<any> {
    return this.http.post(`${this.API_URL}/register`, { fullName, password });
  }

  /**
   * Save authentication data to localStorage and update current user
   */
  saveAuthData(token: string, user: User): void {
    if (!token || !user) {
      console.error("Invalid token or user data");
      return;
    }

    try {
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      this.currentUserSubject.next(user);
    } catch (error) {
      console.error("Error saving auth data:", error);
    }
  }

  /**
   * Get JWT token from localStorage
   */
  getToken(): string | null {
    try {
      return localStorage.getItem("token");
    } catch (error) {
      console.error("Error retrieving token:", error);
      return null;
    }
  }

  /**
   * Get user object from localStorage
   */
  getUser(): User | null {
    try {
      const userStr = localStorage.getItem("user");
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Error retrieving user:", error);
      return null;
    }
  }

  /**
   * Get current user's role
   */
  getRole(): string | null {
    const user = this.getUser();
    return user?.role || null;
  }

  /**
   * Get specific user info by key
   */
  getUserInfo(key: string): any {
    const user = this.getUser();
    return user ? user[key] : null;
  }

  /**
   * Check if user is logged in
   */
  isLoggedIn(): boolean {
    const token = this.getToken();
    const user = this.getUser();
    return !!(token && user);
  }

  /**
   * Check if user has a specific role
   */
  hasRole(role: string): boolean {
    const userRole = this.getRole();
    return userRole === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: string[]): boolean {
    const userRole = this.getRole();
    return userRole ? roles.includes(userRole) : false;
  }

  /**
   * Logout user and clear all auth data
   */
  logout(): void {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.currentUserSubject.next(null);
      this.router.navigate(["/auth/login"]);
    } catch (error) {
      console.error("Error during logout:", error);
    }
  }

  /**
   * Redirect user based on their role
   */
  redirectBasedOnRole(role?: string): void {
    const userRole = role || this.getRole();

    if (!userRole) {
      console.error("No role found for redirect");
      this.router.navigateByUrl("/auth/login");
      return;
    }

    const route = this.roleRedirectMap[userRole];

    if (route) {
      this.router.navigateByUrl(route);
    } else {
      console.warn(`Unknown role: ${userRole}`);
      this.router.navigateByUrl("/unauthorized");
    }
  }

  /**
   * Get redirect route for a specific role
   */
  getRouteForRole(role: string): string {
    return this.roleRedirectMap[role] || "/unauthorized";
  }

  /**
   * Clear all authentication data (useful for cleanup)
   */
  clearAuthData(): void {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.currentUserSubject.next(null);
    } catch (error) {
      console.error("Error clearing auth data:", error);
    }
  }

  /**
   * Check if token exists and appears valid (basic check)
   */
  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      // Basic JWT structure check (header.payload.signature)
      const parts = token.split(".");
      if (parts.length !== 3) return false;

      // Decode payload to check expiration if exists
      const payload = JSON.parse(atob(parts[1]));

      // Check if token has expiration and if it's expired
      if (payload.exp) {
        const expirationDate = new Date(payload.exp * 1000);
        const now = new Date();
        return expirationDate > now;
      }

      return true;
    } catch (error) {
      console.error("Error validating token:", error);
      return false;
    }
  }

  /**
   * Refresh user data from localStorage
   */
  refreshUserData(): void {
    const user = this.getUser();
    this.currentUserSubject.next(user);
  }
}
