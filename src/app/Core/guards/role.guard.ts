import { inject } from "@angular/core";
import {
  Router,
  CanActivateFn,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from "@angular/router";
import { AuthService } from "../services/auth/auth.service";

/**
 * Role Guard
 * Protects routes based on user roles
 * Checks if user has the required role(s) to access a route
 */
export const roleGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // First check if user is authenticated
  if (!authService.isLoggedIn() || !authService.isTokenValid()) {
    console.warn("Access denied: User not authenticated");
    router.navigate(["/auth/login"], {
      queryParams: { returnUrl: state.url },
    });
    return false;
  }

  // Get required roles from route data
  const requiredRoles = route.data["roles"] as string[];

  // If no roles specified, allow access (authenticated users only)
  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }

  // Check if user has any of the required roles
  const userRole = authService.getRole();

  if (userRole && requiredRoles.includes(userRole)) {
    return true;
  }

  // User doesn't have required role
  console.warn(
    `Access denied: User role '${userRole}' not in required roles:`,
    requiredRoles
  );

  // Redirect to user's appropriate dashboard or unauthorized page
  const userDashboard = authService.getRouteForRole(userRole || "");
  if (userDashboard && userDashboard !== "/unauthorized") {
    router.navigate([userDashboard]);
  } else {
    router.navigate(["/unauthorized"]);
  }

  return false;
};
