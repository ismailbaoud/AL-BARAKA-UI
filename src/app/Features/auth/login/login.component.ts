import { Component } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../Core/services/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {

  loginForm!: ReturnType<FormBuilder['group']>;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      fullName: ['', [Validators.required]],
      password: ['', Validators.required],
    });
  }

  get fullName() {
    return this.loginForm.get('fullName');
  }

  get password() {
    return this.loginForm.get('password');
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { fullName, password } = this.loginForm.getRawValue();

    if (!fullName || !password) {
      return;
    }

    this.authService.login(fullName, password).subscribe({
      next: (res) => {
        if (!res?.token || !res?.user) {
          console.error('Invalid login response');
          return;
        }

        this.authService.saveAuthData(res.token, res.user);
        this.authService.redirectBasedOnRole(res.user.role);
      },
      error: (err) => {
        console.error('Login failed', err);
      }
    });
  }


  register() {
    this.router.navigate(['/auth/register'])
  }
}
