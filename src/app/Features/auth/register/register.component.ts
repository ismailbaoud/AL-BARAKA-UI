import { Component, OnInit } from "@angular/core";
import {
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from "@angular/forms";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";

@Component({
  selector: "app-register",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./register.component.html",
  styleUrl: "./register.component.css",
})
export class RegisterComponent implements OnInit {
  registerForm!: ReturnType<FormBuilder["group"]>;
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
  ) {
    this.registerForm = this.fb.group(
      {
        fullName: ["", [Validators.required, Validators.minLength(3)]],
        password: ["", [Validators.required, Validators.minLength(6)]],
        confirmPassword: ["", [Validators.required]],
      },
      {
        validators: this.passwordMatchValidator,
      },
    );
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      const user = this.authService.getUser();
      if (user) {
        this.authService.redirectBasedOnRole(user.role);
      }
    }
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get("password");
    const confirmPassword = control.get("confirmPassword");

    if (!password || !confirmPassword) {
      return null;
    }

    if (confirmPassword.value === "") {
      return null;
    }

    if (password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      const errors = confirmPassword.errors;
      if (errors) {
        delete errors["passwordMismatch"];
        confirmPassword.setErrors(
          Object.keys(errors).length === 0 ? null : errors,
        );
      }
      return null;
    }
  }

  get fullName() {
    return this.registerForm.get("fullName");
  }

  get password() {
    return this.registerForm.get("password");
  }

  get confirmPassword() {
    return this.registerForm.get("confirmPassword");
  }

  onSubmit(): void {
    this.errorMessage = null;
    this.successMessage = null;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.errorMessage = "Please fill in all required fields correctly.";
      return;
    }

    const { fullName, password } = this.registerForm.getRawValue();

    if (!fullName || !password) {
      this.errorMessage = "Full name and password are required.";
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.authService.register(fullName, password).subscribe({
      next: (res) => {
        this.isLoading = false;

        this.successMessage =
          "Registration successful! Redirecting to login...";

        this.registerForm.reset();

        setTimeout(() => {
          this.router.navigate(["/auth/login"]);
        }, 2000);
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
        } else if (err?.status === 409) {
          this.errorMessage =
            "This username is already taken. Please choose another.";
        } else if (err?.status === 400) {
          this.errorMessage =
            "Invalid registration data. Please check your input.";
        } else if (err?.status === 500) {
          this.errorMessage = "Server error. Please try again later.";
        } else {
          this.errorMessage = "Registration failed. Please try again.";
        }

        console.error("Registration failed", err);
      },
    });
  }

  login(): void {
    this.router.navigate(["/auth/login"]);
  }

  dismissError(): void {
    this.errorMessage = null;
  }

  dismissSuccess(): void {
    this.successMessage = null;
  }

  clearForm(): void {
    this.registerForm.reset();
    this.errorMessage = null;
    this.successMessage = null;
  }
}
