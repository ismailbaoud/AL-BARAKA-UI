import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router, RouterModule } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";

@Component({
  selector: "app-navbar",
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: "./navbar.component.html",
  styleUrl: "./navbar.component.css",
})
export class NavbarComponent {
  isMenuOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  get isAuthenticated(): boolean {
    return this.authService.isLoggedIn();
  }

  get currentUser() {
    return this.authService.getUser();
  }

  get userRole(): string {
    const user = this.currentUser;
    if (!user || !user.role) return "";

    switch (user.role) {
      case "ADMIN":
        return "Administrator";
      case "CLIENT":
        return "Client";
      case "AGENT_BANCAIRE":
        return "Bank Agent";
      default:
        return user.role;
    }
  }

  get userName(): string {
    const user = this.currentUser;
    return user?.fullName || "User";
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(["/login"]);
  }
}
