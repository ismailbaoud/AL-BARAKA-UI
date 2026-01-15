import { HttpInterceptorFn, HttpErrorResponse } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authToken = localStorage.getItem("token");

  let clonedReq = req;
  if (
    authToken &&
    !req.url.includes("/auth/login") &&
    !req.url.includes("/auth/register")
  ) {
    clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`,
      },
    });
  }

  return next(clonedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error("HTTP Error:", error);

      switch (error.status) {
        case 401:
          console.error("Unauthorized access - Token invalid or expired");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.navigate(["/auth/login"], {
            queryParams: { sessionExpired: "true" },
          });
          break;

        case 403:
          console.error("Access forbidden - Insufficient permissions");
          router.navigate(["/unauthorized"]);
          break;

        case 404:
          console.error("Resource not found");
          break;

        case 500:
        case 502:
        case 503:
          console.error("Server error occurred");
          break;

        case 0:
          console.error(
            "Network error - Unable to connect to server. Please check if the backend is running.",
          );
          break;

        default:
          console.error(`Error ${error.status}: ${error.message}`);
      }

      return throwError(() => error);
    }),
  );
};
