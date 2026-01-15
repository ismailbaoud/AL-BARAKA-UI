import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";

@Component({
  selector: "app-register",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./register.component.html",
  styleUrl: "./register.component.css",
})
export class RegisterComponent {
  registerForm!: ReturnType<FormBuilder["group"]>;
  errorMessage: string = "";
  successMessage: string = "";
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
  ) {
    this.registerForm = this.fb.group({
      fullName: ["", [Validators.required, Validators.minLength(3)]],
      password: ["", [Validators.required, Validators.minLength(6)]],
    });
  }

  get fullName() {
    return this.registerForm.get("fullName");
  }

  get password() {
    return this.registerForm.get("password");
  }

  onSubmit(): void {
    // Reset messages
    this.errorMessage = "";
    this.successMessage = "";

    // Validate form
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { fullName, password } = this.registerForm.getRawValue();

    if (!fullName || !password) {
      this.errorMessage = "Please provide both full name and password";
      return;
    }

    this.isLoading = true;

    this.authService.register(fullName, password).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage =
          "Registration successful! Redirecting to login...";

        // Redirect to login after 2 seconds
        setTimeout(() => {
          this.router.navigate(["/auth/login"]);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        console.error("Registration failed", error);

        // Set user-friendly error message
        if (error.status === 409) {
          this.errorMessage =
            "This user already exists. Please try a different name.";
        } else if (error.status === 0) {
          this.errorMessage =
            "Cannot connect to server. Please check your connection.";
        } else if (error.status === 500) {
          this.errorMessage = "Server error. Please try again later.";
        } else {
          this.errorMessage =
            error.error?.message || "Registration failed. Please try again.";
        }
      },
    });
  }

  login(): void {
    this.router.navigate(["/auth/login"]);
  }
}
