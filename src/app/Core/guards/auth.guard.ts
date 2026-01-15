import { inject } from "@angular/core";
import { Router, CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { AuthService } from "../services/auth/auth.service";

/**
 * Auth Guard
 * Protects routes that require authentication
 * Redirects to login page if user is not authenticated
 */
export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check if user is logged in and token is valid
  if (authService.isLoggedIn() && authService.isTokenValid()) {
    return true;
  }

  // User is not authenticated, redirect to login with return URL
  console.warn("Access denied: User not authenticated");
  router.navigate(["/auth/login"], {
    queryParams: { returnUrl: state.url },
  });

  return false;
};
