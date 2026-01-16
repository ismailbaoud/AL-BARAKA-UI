import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";
import {
  AdminService,
  UserResponse,
  UserUpdateRequest,
  Role,
  OperationsListResponse,
} from "../../../Core/services/admin/admin.service";

@Component({
  selector: "app-admin-dashboard",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./admin-dashboard.component.html",
  styleUrl: "./admin-dashboard.component.css",
})
export class AdminDashboardComponent implements OnInit {
  userName: string = "";
  userRole: string = "";

  // User Management
  users: UserResponse[] = [];
  selectedUser: UserResponse | null = null;
  isLoadingUsers: boolean = false;
  errorMessage: string = "";
  successMessage: string = "";

  // Operations
  operations: OperationsListResponse | null = null;
  selectedOperation: any = null;
  isLoadingOperations: boolean = false;

  // View states
  activeView: "dashboard" | "users" | "operations" = "dashboard";

  // Modal states
  showEditModal: boolean = false;
  showDeleteModal: boolean = false;
  showUserDetailModal: boolean = false;
  showOperationDetailModal: boolean = false;

  // Edit form
  editForm: UserUpdateRequest = {
    role: undefined,
    active: undefined,
  };

  // Role enum for template
  Role = Role;
  roleKeys = Object.keys(Role) as Array<keyof typeof Role>;

  constructor(
    private authService: AuthService,
    private adminService: AdminService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user) {
      this.userName = user.fullName;
      this.userRole = user.role;
    }

    // Load initial data
    this.loadUsers();
  }

  // View Navigation
  switchView(view: "dashboard" | "users" | "operations"): void {
    this.activeView = view;
    this.clearMessages();

    if (view === "users" && this.users.length === 0) {
      this.loadUsers();
    } else if (view === "operations" && !this.operations) {
      this.loadOperations();
    }
  }

  // User Management Methods
  loadUsers(): void {
    this.isLoadingUsers = true;
    this.errorMessage = "";

    this.adminService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.isLoadingUsers = false;
      },
      error: (error) => {
        this.errorMessage = error.message || "Failed to load users";
        this.isLoadingUsers = false;
      },
    });
  }

  viewUserDetails(user: UserResponse): void {
    this.selectedUser = user;
    this.showUserDetailModal = true;
    this.clearMessages();
  }

  openEditModal(user: UserResponse): void {
    this.selectedUser = user;
    this.editForm = {
      role: user.role,
      active: user.active,
    };
    this.showEditModal = true;
    this.clearMessages();
  }

  openDeleteModal(user: UserResponse): void {
    this.selectedUser = user;
    this.showDeleteModal = true;
    this.clearMessages();
  }

  updateUser(): void {
    if (!this.selectedUser) return;

    this.isLoadingUsers = true;
    this.errorMessage = "";

    this.adminService
      .updateUser(this.selectedUser.id, this.editForm)
      .subscribe({
        next: (updatedUser) => {
          // Update user in the list
          const index = this.users.findIndex((u) => u.id === updatedUser.id);
          if (index !== -1) {
            this.users[index] = updatedUser;
          }

          this.successMessage = "User updated successfully";
          this.closeEditModal();
          this.isLoadingUsers = false;

          // Clear success message after 3 seconds
          setTimeout(() => (this.successMessage = ""), 3000);
        },
        error: (error) => {
          this.errorMessage = error.message || "Failed to update user";
          this.isLoadingUsers = false;
        },
      });
  }

  deleteUser(): void {
    if (!this.selectedUser) return;

    this.isLoadingUsers = true;
    this.errorMessage = "";

    this.adminService.deleteUser(this.selectedUser.id).subscribe({
      next: () => {
        // Remove user from the list
        this.users = this.users.filter((u) => u.id !== this.selectedUser!.id);

        this.successMessage = "User deleted successfully";
        this.closeDeleteModal();
        this.isLoadingUsers = false;

        // Clear success message after 3 seconds
        setTimeout(() => (this.successMessage = ""), 3000);
      },
      error: (error) => {
        this.errorMessage = error.message || "Failed to delete user";
        this.isLoadingUsers = false;
      },
    });
  }

  // Operations Methods
  loadOperations(): void {
    this.isLoadingOperations = true;
    this.errorMessage = "";

    this.adminService.getAllOperations().subscribe({
      next: (operations) => {
        console.log("Operations loaded:", operations);
        this.operations = operations;
        this.isLoadingOperations = false;
      },
      error: (error) => {
        console.error("Failed to load operations:", error);
        this.errorMessage = error.message || "Failed to load operations";
        this.isLoadingOperations = false;
        // Initialize with empty structure to prevent template errors
        this.operations = {
          operations: [],
          total: 0,
        };
      },
    });
  }

  // Modal Methods
  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedUser = null;
    this.editForm = { role: undefined, active: undefined };
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.selectedUser = null;
  }

  closeUserDetailModal(): void {
    this.showUserDetailModal = false;
    this.selectedUser = null;
  }

  // Operation Detail Modal
  viewOperationDetails(operation: any): void {
    this.selectedOperation = operation;
    this.showOperationDetailModal = true;
    this.clearMessages();
  }

  closeOperationDetailModal(): void {
    this.showOperationDetailModal = false;
    this.selectedOperation = null;
  }

  // Utility Methods
  getRoleBadgeColor(role: Role): string {
    return this.adminService.getRoleBadgeColor(role);
  }

  getStatusBadgeColor(active: boolean): string {
    return this.adminService.getStatusBadgeColor(active);
  }

  formatDate(dateString: string): string {
    return this.adminService.formatDate(dateString);
  }

  clearMessages(): void {
    this.errorMessage = "";
    this.successMessage = "";
  }

  logout(): void {
    this.authService.logout();
  }

  // Statistics (placeholder - should be fetched from backend)
  get totalUsers(): number {
    return this.users.length;
  }

  get activeUsers(): number {
    return this.users.filter((u) => u.active).length;
  }

  get totalClients(): number {
    return this.users.filter((u) => u.role === Role.CLIENT).length;
  }

  get totalAgents(): number {
    return this.users.filter((u) => u.role === Role.AGENT_BANCAIRE).length;
  }

  get totalOperations(): number {
    return this.operations?.total || 0;
  }
}
