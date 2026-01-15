import { Routes } from "@angular/router";
import { LoginComponent } from "./Features/auth/login/login.component";
import { RegisterComponent } from "./Features/auth/register/register.component";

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
    path: "**",
    redirectTo: "auth/login",
  },
];
