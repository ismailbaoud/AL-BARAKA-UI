import { Routes } from "@angular/router";
import { LoginComponent } from "./Features/auth/login/login.component";
import { RegisterComponent } from "./Features/auth/register/register.component";
import { ClientDashboardComponent } from "./Features/dashboard/client-dashboard/client-dashboard.component";
import { AdminDashboardComponent } from "./Features/dashboard/admin-dashboard/admin-dashboard.component";
import { AgentDashboardComponent } from "./Features/dashboard/agent-dashboard/agent-dashboard.component";
import { NotFoundComponent } from "./Features/errors/not-found/not-found.component";
import { UnauthorizedComponent } from "./Features/errors/unauthorized/unauthorized.component";
import { ServerErrorComponent } from "./Features/errors/server-error/server-error.component";
import { DashboardOverviewComponent } from "./Features/dashboard/pages/dashboard-overview/dashboard-overview.component";
import { OperationsPageComponent } from "./Features/dashboard/pages/operations-page/operations-page.component";
import { DocumentsPageComponent } from "./Features/dashboard/pages/documents-page/documents-page.component";
import { UsersListPageComponent } from "./Features/dashboard/pages/users-list-page/users-list-page.component";
import { UserDetailsPageComponent } from "./Features/dashboard/pages/user-details-page/user-details-page.component";
import { AdminOperationsPageComponent } from "./Features/dashboard/pages/admin-operations-page/admin-operations-page.component";
import { AgentOperationsPageComponent } from "./Features/dashboard/pages/agent-operations-page/agent-operations-page.component";
import { authGuard } from "./Core/guards/auth.guard";
import { roleGuard } from "./Core/guards/role.guard";

export const routes: Routes = [
  {
    path: "",
    redirectTo: "auth/login",
    pathMatch: "full",
  },

  {
    path: "auth/login",
    component: LoginComponent,
  },
  {
    path: "auth/register",
    component: RegisterComponent,
  },

  {
    path: "client",
    component: ClientDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ["CLIENT"] },
    children: [
      {
        path: "",
        redirectTo: "dashboard",
        pathMatch: "full",
      },
      {
        path: "dashboard",
        component: DashboardOverviewComponent,
      },
      {
        path: "operations",
        component: OperationsPageComponent,
      },
      {
        path: "documents",
        component: DocumentsPageComponent,
      },
    ],
  },

  {
    path: "admin",
    component: AdminDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ["ADMIN"] },
    children: [
      {
        path: "",
        redirectTo: "users",
        pathMatch: "full",
      },
      {
        path: "users",
        component: UsersListPageComponent,
      },
      {
        path: "users/:id",
        component: UserDetailsPageComponent,
      },
      {
        path: "operations",
        component: AdminOperationsPageComponent,
      },
    ],
  },

  {
    path: "agent",
    component: AgentDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ["AGENT_BANCAIRE"] },
    children: [
      {
        path: "",
        redirectTo: "operations",
        pathMatch: "full",
      },
      {
        path: "operations",
        component: AgentOperationsPageComponent,
      },
    ],
  },

  {
    path: "unauthorized",
    component: UnauthorizedComponent,
  },
  {
    path: "server-error",
    component: ServerErrorComponent,
  },
  {
    path: "404",
    component: NotFoundComponent,
  },

  {
    path: "**",
    component: NotFoundComponent,
  },
];
