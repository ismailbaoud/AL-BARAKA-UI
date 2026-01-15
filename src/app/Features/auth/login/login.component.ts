import { Component, OnInit } from "@angular/core";
import { FormBuilder, Validators, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { Router, ActivatedRoute } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./login.component.html",
})
export class LoginComponent implements OnInit {
  loginForm!: ReturnType<FormBuilder["group"]>;
  isLoading = false;
  errorMessage: string | null = null;
  sessionExpired = false;
  returnUrl: string = "/";

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private authService: AuthService,
  ) {
    this.loginForm = this.fb.group({
      fullName: ["", [Validators.required, Validators.minLength(3)]],
      password: ["", [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void {
    this.sessionExpired =
      this.route.snapshot.queryParams["sessionExpired"] === "true";

    this.returnUrl = this.route.snapshot.queryParams["returnUrl"] || "/";

    if (this.sessionExpired) {
      this.errorMessage = "Your session has expired. Please login again.";
    }

    if (this.authService.isLoggedIn()) {
      const user = this.authService.getUser();
      if (user) {
        this.authService.redirectBasedOnRole(user.role);
      }
    }
  }

  get fullName() {
    return this.loginForm.get("fullName");
  }

  get password() {
    return this.loginForm.get("password");
  }

  onSubmit(): void {
    this.errorMessage = null;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMessage = "Please fill in all required fields correctly.";
      return;
    }

    const { fullName, password } = this.loginForm.getRawValue();

    if (!fullName || !password) {
      this.errorMessage = "Full name and password are required.";
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.authService.login(fullName, password).subscribe({
      next: (res) => {
        this.isLoading = false;

        if (!res?.token || !res?.user) {
          this.errorMessage = "Invalid response from server. Please try again.";
          return;
        }

        this.authService.saveAuthData(res.token, res.user);

        if (
          this.returnUrl &&
          this.returnUrl !== "/" &&
          this.returnUrl !== "/auth/login"
        ) {
          this.router.navigateByUrl(this.returnUrl);
        } else {
          this.authService.redirectBasedOnRole(res.user.role);
        }
      },
      error: (err) => {
        this.isLoading = false;

        if (err?.message) {
          this.errorMessage = err.message;
        } else if (err?.error?.message) {
          this.errorMessage = err.error.message;
        } else if (err?.status === 0) {
          this.errorMessage =
            "Unable to connect to server. Please check your connection.";
        } else if (err?.status === 401) {
          this.errorMessage = "Invalid username or password. Please try again.";
        } else if (err?.status === 500) {
          this.errorMessage = "Server error. Please try again later.";
        } else {
          this.errorMessage = "Login failed. Please try again.";
        }

        console.error("Login failed", err);
      },
    });
  }

  register(): void {
    this.router.navigate(["/auth/register"]);
  }

  dismissError(): void {
    this.errorMessage = null;
    this.sessionExpired = false;
  }

  clearForm(): void {
    this.loginForm.reset();
    this.errorMessage = null;
  }
}
