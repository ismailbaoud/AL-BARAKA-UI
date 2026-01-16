import { Injectable } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { OperationResponse, Status } from "../../models/operation.model";

@Injectable({
  providedIn: "root",
})
export class AgentService {
  private API_URL = "http://localhost:8082/api";

  constructor(private http: HttpClient) {}

  getPendingOperations(): Observable<OperationResponse[]> {
    return this.http
      .get<OperationResponse[]>(`${this.API_URL}/agent/operations/pending`)
      .pipe(
        map((operations) =>
          operations.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
        ),
        catchError(this.handleError),
      );
  }

  approveOperation(operationId: number): Observable<OperationResponse> {
    return this.http
      .put<OperationResponse>(
        `${this.API_URL}/agent/operations/${operationId}/approve`,
        {},
      )
      .pipe(catchError(this.handleError));
  }

  rejectOperation(operationId: number): Observable<OperationResponse> {
    return this.http
      .put<OperationResponse>(
        `${this.API_URL}/agent/operations/${operationId}/reject`,
        {},
      )
      .pipe(catchError(this.handleError));
  }

  getOperationById(operationId: number): Observable<OperationResponse> {
    return this.http
      .get<OperationResponse>(`${this.API_URL}/agent/operations/${operationId}`)
      .pipe(catchError(this.handleError));
  }

  getStatusColor(status: Status): string {
    const colors: Record<Status, string> = {
      [Status.PENDING]: "bg-yellow-100 text-yellow-800 border-yellow-300",
      [Status.APPROVED]: "bg-blue-100 text-blue-800 border-blue-300",
      [Status.REJECTED]: "bg-red-100 text-red-800 border-red-300",
      [Status.EXECUTED]: "bg-green-100 text-green-800 border-green-300",
      [Status.FAILED]: "bg-gray-100 text-gray-800 border-gray-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  }

  getOperationTypeIcon(operationType: string): string {
    const icons: Record<string, string> = {
      DEPOSIT: "💰",
      WITHDRAWAL: "💸",
      TRANSFER: "🔄",
      PAYMENT: "💳",
    };
    return icons[operationType] || "📄";
  }

  formatCurrency(amount: number, currency: string = "DH"): string {
    return `${amount.toLocaleString("fr-MA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ${currency}`;
  }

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

  getTimeAgo(dateString: string): string {
    if (!dateString) return "N/A";

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return this.formatDate(dateString);
  }

  downloadDocument(documentId: number): Observable<Blob> {
    return this.http
      .get(`${this.API_URL}/agent/documents/${documentId}`, {
        responseType: "blob",
      })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = "An unknown error occurred";

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || "Invalid request";
          break;
        case 401:
          errorMessage = "Unauthorized access";
          break;
        case 403:
          errorMessage = "Access forbidden";
          break;
        case 404:
          errorMessage = "Resource not found";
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

    return throwError(() => new Error(errorMessage));
  }
}
