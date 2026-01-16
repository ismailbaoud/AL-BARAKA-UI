import { Injectable } from "@angular/core";
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError, map } from "rxjs/operators";

/**
 * User Role Enum
 */
export enum Role {
  ADMIN = "ADMIN",
  CLIENT = "CLIENT",
  AGENT_BANCAIRE = "AGENT_BANCAIRE",
}

/**
 * User Response Interface
 */
export interface UserResponse {
  id: number;
  fullName: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

/**
 * User Update Request Interface
 */
export interface UserUpdateRequest {
  role?: Role;
  active?: boolean;
}

/**
 * Document Response Interface
 */
export interface DocumentResponse {
  id: number;
  fileName: string;
  fileType: string;
  storagePath: string;
  createdAt: string;
  operationId: number;
}

/**
 * Operation Response for Admin
 */
export interface OperationSummary {
  id: number;
  userId: number;
  userFullName: string;
  operationType: string;
  amount: number;
  status: string;
  createdAt: string;
  documents?: DocumentResponse[];
}

/**
 * Operations List Response
 */
export interface OperationsListResponse {
  operations: OperationSummary[];
  total: number;
}

@Injectable({
  providedIn: "root",
})
export class AdminService {
  private API_URL = "http://localhost:8082/api/admin/users";

  constructor(private http: HttpClient) {}

  /**
   * Get authorization headers with JWT token
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem("token");
    return new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    });
  }

  /**
   * Get all users
   */
  getAllUsers(): Observable<UserResponse[]> {
    return this.http
      .get<UserResponse[]>(this.API_URL, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get user by ID
   */
  getUserById(userId: number): Observable<UserResponse> {
    return this.http
      .get<UserResponse>(`${this.API_URL}/${userId}`, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  /**
   * Update user (role and/or active status)
   */
  updateUser(
    userId: number,
    updates: UserUpdateRequest,
  ): Observable<UserResponse> {
    return this.http
      .put<UserResponse>(`${this.API_URL}/${userId}`, updates, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  /**
   * Delete user by ID
   */
  deleteUser(userId: number): Observable<void> {
    return this.http
      .delete<void>(`${this.API_URL}/${userId}`, {
        headers: this.getHeaders(),
      })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get all operations (for consultation only)
   */
  getAllOperations(): Observable<OperationsListResponse> {
    return this.http
      .get<any>(`${this.API_URL}/operations`, {
        headers: this.getHeaders(),
      })
      .pipe(
        map((response) => {
          // Handle if backend returns array directly
          if (Array.isArray(response)) {
            return {
              operations: response,
              total: response.length,
            };
          }
          // Handle if backend returns object with operations array
          if (response && response.operations) {
            return {
              operations: response.operations,
              total: response.total || response.operations.length,
            };
          }
          // Handle empty or unexpected response
          return {
            operations: [],
            total: 0,
          };
        }),
        catchError(this.handleError),
      );
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string): string {
    if (!dateString) return "N/A";

    const date = new Date(dateString);
    return date.toLocaleString("fr-MA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /**
   * Get role badge color
   */
  getRoleBadgeColor(role: Role): string {
    const colors: Record<Role, string> = {
      [Role.ADMIN]: "bg-purple-100 text-purple-800 border-purple-300",
      [Role.CLIENT]: "bg-blue-100 text-blue-800 border-blue-300",
      [Role.AGENT_BANCAIRE]: "bg-green-100 text-green-800 border-green-300",
    };
    return colors[role] || "bg-gray-100 text-gray-800 border-gray-300";
  }

  /**
   * Get status badge color
   */
  getStatusBadgeColor(active: boolean): string {
    return active
      ? "bg-green-100 text-green-800 border-green-300"
      : "bg-red-100 text-red-800 border-red-300";
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = "An unknown error occurred";

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || "Invalid request";
          break;
        case 401:
          errorMessage = "Unauthorized access. Please login again.";
          break;
        case 403:
          errorMessage = "Access forbidden. You don't have permission.";
          break;
        case 404:
          errorMessage = "User not found";
          break;
        case 409:
          errorMessage = error.error?.message || "Conflict occurred";
          break;
        case 500:
          errorMessage = "Server error. Please try again later";
          break;
        default:
          errorMessage = error.error?.message || `Error: ${error.status}`;
      }
    }

    console.error("Admin Service Error:", errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}
