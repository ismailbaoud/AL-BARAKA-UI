import { Component } from "@angular/core";
import { FormBuilder, Validators, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  loginForm!: ReturnType<FormBuilder["group"]>;
  errorMessage: string = "";
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
  ) {
    this.loginForm = this.fb.group({
      fullName: ["", [Validators.required, Validators.minLength(3)]],
      password: ["", [Validators.required, Validators.minLength(6)]],
    });
  }

  get fullName() {
    return this.loginForm.get("fullName");
  }

  get password() {
    return this.loginForm.get("password");
  }

  onSubmit(): void {
    // Reset error message
    this.errorMessage = "";

    // Validate form
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { fullName, password } = this.loginForm.getRawValue();

    if (!fullName || !password) {
      this.errorMessage = "Please provide both full name and password";
      return;
    }

    this.isLoading = true;

    this.authService.login(fullName, password).subscribe({
      next: (response) => {
        this.isLoading = false;

        // Validate response structure
        if (!response?.token || !response?.user) {
          console.error("Invalid login response structure");
          this.errorMessage = "Invalid response from server";
          return;
        }

        // Validate user role
        if (!response.user.role) {
          console.error("User role not found in response");
          this.errorMessage = "User role not found";
          return;
        }

        // Auth data is already saved by the service via tap operator
        // Just redirect based on role
        this.authService.redirectBasedOnRole(response.user.role);
      },
      error: (error) => {
        this.isLoading = false;
        console.error("Login failed", error);

        // Set user-friendly error message
        if (error.status === 401) {
          this.errorMessage = "Invalid credentials. Please try again.";
        } else if (error.status === 0) {
          this.errorMessage =
            "Cannot connect to server. Please check your connection.";
        } else if (error.status === 500) {
          this.errorMessage = "Server error. Please try again later.";
        } else {
          this.errorMessage =
            error.error?.message || "Login failed. Please try again.";
        }
      },
    });
  }

  register(): void {
    this.router.navigate(["/auth/register"]);
  }
}
