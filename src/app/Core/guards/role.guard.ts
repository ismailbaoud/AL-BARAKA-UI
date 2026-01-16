import { inject } from "@angular/core";
import {
  Router,
  CanActivateFn,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from "@angular/router";
import { AuthService } from "../services/auth/auth.service";

export const roleGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn() || !authService.isTokenValid()) {
    router.navigate(["/auth/login"], {
      queryParams: { returnUrl: state.url },
    });
    return false;
  }

  const requiredRoles = route.data["roles"] as string[];

  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }

  const userRole = authService.getRole();

  if (userRole && requiredRoles.includes(userRole)) {
    return true;
  }

  const userDashboard = authService.getRouteForRole(userRole || "");
  if (userDashboard && userDashboard !== "/unauthorized") {
    router.navigate([userDashboard]);
  } else {
    router.navigate(["/unauthorized"]);
  }

  return false;
};
