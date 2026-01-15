import { Injectable } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Observable, throwError, BehaviorSubject } from "rxjs";
import { Router } from "@angular/router";
import { catchError, tap } from "rxjs/operators";
import { environment } from "../../../../environments/environment";

export interface User {
  id?: string; // Optional: User's unique ID
  fullName: string; // Required: User's full name
  role: string; // Required: User's role (ADMIN, CLIENT, AGENT_BANCAIRE)
  email?: string; // Optional: User's email
}

export interface AuthResponse {
  token: string; // JWT token for authentication
  user: User; // User information
  message?: string; // Optional: Success message
}

export interface ErrorResponse {
  message: string; // Error message to show user
  error?: string; // Technical error details
  statusCode?: number; // HTTP status code
}

@Injectable({
  providedIn: "root", // Available throughout the entire app
})
export class AuthService {
  private API_URL = environment.apiUrl + "/auth";

  private roleRedirectMap: Record<string, string> = {
    ADMIN: "/admin", // Admins go here (redirects to /admin/users)
    CLIENT: "/client/dashboard", // Clients go here
    AGENT_BANCAIRE: "/agent/dashboard", // Agents go here
  };

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(
    this.isLoggedIn(),
  );
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<User | null>(this.getUser());
  public currentUser$ = this.currentUserSubject.asObservable();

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
        catchError(this.handleError),
      );
  }

  register(fullName: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/register`, { fullName, password })
      .pipe(catchError(this.handleError));
  }

  redirectBasedOnRole(role: string): void {
    const route = this.roleRedirectMap[role];

    if (route) {
      this.router.navigateByUrl(route);
    } else {
      console.error(`Unknown role: ${role}`);
      this.router.navigateByUrl("/unauthorized");
    }
  }

  saveAuthData(token: string, user: User): void {
    try {
      localStorage.setItem(environment.session.tokenKey, token);
      localStorage.setItem(environment.session.userKey, JSON.stringify(user));
      this.isAuthenticatedSubject.next(true);
      this.currentUserSubject.next(user);
    } catch (error) {
      console.error("Failed to save auth data:", error);
    }
  }

  logout(): void {
    try {
      localStorage.removeItem(environment.session.tokenKey);
      localStorage.removeItem(environment.session.userKey);
      this.isAuthenticatedSubject.next(false);
      this.currentUserSubject.next(null);
      this.router.navigate(["/auth/login"]);
    } catch (error) {
      console.error("Error during logout:", error);
    }
  }

  getToken(): string | null {
    try {
      return localStorage.getItem(environment.session.tokenKey);
    } catch (error) {
      console.error("Error retrieving token:", error);
      return null;
    }
  }

  getUser(): User | null {
    try {
      const userStr = localStorage.getItem(environment.session.userKey);
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Error retrieving user:", error);
      return null;
    }
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const user = this.getUser();
    return !!token && !!user;
  }

  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.role === role;
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getUser();
    return !!user && roles.includes(user.role);
  }

  validateToken(): boolean {
    const token = this.getToken();
    const user = this.getUser();

    if (!token || !user) {
      this.logout();
      return false;
    }

    return true;
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = "An unknown error occurred";

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Network error: ${error.error.message}`;
    } else {
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.status === 0) {
        errorMessage =
          "Unable to connect to the server. Please check your internet connection.";
      } else if (error.status === 401) {
        errorMessage =
          "Invalid credentials. Please check your username and password.";
      } else if (error.status === 403) {
        errorMessage =
          "Access denied. You do not have permission to perform this action.";
      } else if (error.status === 404) {
        errorMessage = "The requested resource was not found.";
      } else if (error.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else {
        errorMessage = `Server error: ${error.status} - ${error.statusText}`;
      }
    }

    console.error("Auth Service Error:", errorMessage, error);

    return throwError(() => ({
      message: errorMessage,
      status: error.status,
      error: error.error,
    }));
  }

  getUserFullName(): string {
    const user = this.getUser();
    return user?.fullName || "Guest";
  }

  getUserRole(): string | null {
    const user = this.getUser();
    return user?.role || null;
  }

  clearAuthData(): void {
    localStorage.removeItem(environment.session.tokenKey);
    localStorage.removeItem(environment.session.userKey);
    this.isAuthenticatedSubject.next(false);
    this.currentUserSubject.next(null);
  }
}
