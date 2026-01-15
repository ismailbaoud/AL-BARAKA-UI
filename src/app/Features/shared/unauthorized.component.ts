import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../Core/services/auth/auth.service';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 px-4">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
        <!-- Icon -->
        <div class="mb-6">
          <div class="text-8xl">🚫</div>
        </div>

        <!-- Title -->
        <h1 class="text-3xl font-bold text-gray-800 mb-2">Access Denied</h1>
        <p class="text-gray-600 mb-6">
          You don't have permission to access this page.
        </p>

        <!-- User Info -->
        <div class="bg-gray-50 rounded-lg p-4 mb-6" *ngIf="userName">
          <p class="text-sm text-gray-600">Logged in as:</p>
          <p class="text-lg font-semibold text-gray-800">{{ userName }}</p>
          <p class="text-sm text-gray-500">({{ userRole }})</p>
        </div>

        <!-- Actions -->
        <div class="space-y-3">
          <button
            (click)="goToDashboard()"
            class="w-full py-3 rounded-xl text-white font-semibold
                   bg-indigo-600 hover:bg-indigo-700
                   transition duration-200 shadow-lg"
          >
            Go to My Dashboard
          </button>

          <button
            (click)="logout()"
            class="w-full py-3 rounded-xl text-gray-700 font-semibold
                   bg-gray-200 hover:bg-gray-300
                   transition duration-200"
          >
            Logout
          </button>
        </div>

        <!-- Help Text -->
        <p class="text-xs text-gray-500 mt-6">
          If you believe this is an error, please contact your system administrator.
        </p>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
      20%, 40%, 60%, 80% { transform: translateX(5px); }
    }

    div:hover .text-8xl {
      animation: shake 0.5s ease-in-out;
    }
  `]
})
export class UnauthorizedComponent implements OnInit {
  userName: string = '';
  userRole: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user) {
      this.userName = user.fullName;
      this.userRole = user.role;
    }
  }

  goToDashboard(): void {
    const role = this.authService.getRole();
    if (role) {
      this.authService.redirectBasedOnRole(role);
    } else {
      this.router.navigate(['/auth/login']);
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
