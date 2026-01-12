import { LoginComponent } from './Features/auth/login/login.component';
import { Routes } from '@angular/router';
import { RegisterComponent } from './Features/auth/register/register.component';
import { ClientDashboardComponent } from './Features/dashboard/client-dashboard/client-dashboard.component';
import { AdminDashboardComponent } from './Features/dashboard/admin-dashboard/admin-dashboard.component';
import { AgentDashboardComponent } from './Features/dashboard/agent-dashboard/agent-dashboard.component';

export const routes: Routes = [
     { path: 'auth/login', component: LoginComponent },
     { path: 'auth/register', component: RegisterComponent },
     { path: 'client/dashboard', component: ClientDashboardComponent },
     { path: 'admin/dashboard', component: AdminDashboardComponent },
     { path: 'agent/dashboard', component: AgentDashboardComponent },
  { path: '**', redirectTo: 'auth/login' }
];
