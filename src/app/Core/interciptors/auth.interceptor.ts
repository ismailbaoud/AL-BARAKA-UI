import { HttpInterceptorFn, HttpErrorResponse } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";

/**
 * Authentication Interceptor
 * Automatically attaches JWT token to outgoing HTTP requests
 * Handles authentication errors (401, 403)
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  // Get token from localStorage
  const authToken = localStorage.getItem("token");

  // List of endpoints that should not have the token attached
  const excludedUrls = [
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
  ];

  // Check if the current request URL should be excluded
  const shouldExclude = excludedUrls.some((url) => req.url.includes(url));

  // If token exists and URL is not excluded, attach it to the request
  if (authToken && !shouldExclude) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    // Handle the request with error handling
    return next(clonedReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle authentication errors
        if (error.status === 401) {
          // Token is invalid or expired
          console.error("Authentication failed: Token invalid or expired");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.navigate(["/auth/login"], {
            queryParams: { returnUrl: router.url },
          });
        } else if (error.status === 403) {
          // User doesn't have permission
          console.error("Access forbidden: Insufficient permissions");
          router.navigate(["/unauthorized"]);
        }

        return throwError(() => error);
      }),
    );
  }

  // If no token or URL is excluded, pass the original request
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle errors for non-authenticated requests
      if (error.status === 0) {
        console.error("Network error: Could not connect to server");
      }
      return throwError(() => error);
    }),
  );
};
