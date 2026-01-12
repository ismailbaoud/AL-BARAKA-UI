import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../Core/services/auth/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  registerForm!: ReturnType<FormBuilder['group']>;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private AuthService: AuthService
  ) {
    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  get fullName() {
    return this.registerForm.get('fullName');
  }

  get password() {
    return this.registerForm.get('password');
  }

  onSubmit() {
    if( this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { fullName, password } = this.registerForm.getRawValue();

    if(!fullName || !password) {
      return;
    }

    this.AuthService.register(fullName, password).subscribe({
      next: (res)=> {
        console.log('register success', res);
        this.router.navigate(['/auth/login'])
      },
      error: (err)=> {
        console.log('Login failed', err);
      }
    })
  }

  login() {
    this.router.navigate(['/auth/login'])
  }

}
