import { Routes } from "@angular/router";
import { LoginComponent } from "./Features/auth/login/login.component";
import { RegisterComponent } from "./Features/auth/register/register.component";
import { ClientDashboardComponent } from "./Features/dashboards/client-dashboard/client-dashboard.component";
import { AdminDashboardComponent } from "./Features/dashboards/admin-dashboard/admin-dashboard.component";
import { AgentDashboardComponent } from "./Features/dashboards/agent-dashboard/agent-dashboard.component";
import { UnauthorizedComponent } from "./Features/shared/unauthorized.component";
import { authGuard } from "./Core/guards/auth.guard";
import { roleGuard } from "./Core/guards/role.guard";

export const routes: Routes = [
  // Public routes (no authentication required)
  {
    path: "auth/login",
    component: LoginComponent,
  },
  {
    path: "auth/register",
    component: RegisterComponent,
  },

  // Unauthorized page (accessible to authenticated users)
  {
    path: "unauthorized",
    component: UnauthorizedComponent,
    canActivate: [authGuard],
  },

  // Protected routes (authentication + role required)
  {
    path: "client/dashboard",
    component: ClientDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ["CLIENT"] },
  },
  {
    path: "admin/dashboard",
    component: AdminDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ["ADMIN"] },
  },
  {
    path: "agent/dashboard",
    component: AgentDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ["AGENT_BANCAIRE"] },
  },

  // Default route - redirect to login
  {
    path: "",
    redirectTo: "auth/login",
    pathMatch: "full",
  },

  // Wildcard route - redirect to login
  {
    path: "**",
    redirectTo: "auth/login",
  },
];
