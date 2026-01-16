import { Component, OnInit, ViewChild } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";
import { AgentService } from "../../../Core/services/agent/agent.service";
import {
  OperationResponse,
  Status,
} from "../../../Core/models/operation.model";
import { OperationDetailModalComponent } from "./operation-detail-modal.component";

@Component({
  selector: "app-agent-dashboard",
  standalone: true,
  imports: [CommonModule, OperationDetailModalComponent],
  templateUrl: "./agent-dashboard.component.html",
  styleUrl: "./agent-dashboard.component.css",
})
export class AgentDashboardComponent implements OnInit {
  @ViewChild(OperationDetailModalComponent)
  modal!: OperationDetailModalComponent;

  userName: string = "";
  userRole: string = "";

  // Operations data
  pendingOperations: OperationResponse[] = [];
  selectedOperation: OperationResponse | null = null;
  isModalOpen: boolean = false;

  // Loading and error states
  isLoading: boolean = false;
  errorMessage: string = "";
  successMessage: string = "";

  // Statistics
  totalPendingCount: number = 0;
  todayProcessedCount: number = 0;

  // Filter state
  selectedFilter: "all" | "deposit" | "withdrawal" | "transfer" | "payment" =
    "all";

  constructor(
    private authService: AuthService,
    private agentService: AgentService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user) {
      this.userName = user.fullName;
      this.userRole = user.role;
    }

    this.loadPendingOperations();
  }

  loadPendingOperations(): void {
    this.isLoading = true;
    this.errorMessage = "";

    this.agentService.getPendingOperations().subscribe({
      next: (operations) => {
        this.pendingOperations = operations;
        this.totalPendingCount = operations.length;
        this.isLoading = false;
        this.todayProcessedCount = 0;
      },
      error: (error) => {
        this.errorMessage =
          error.message || "Failed to load pending operations";
        this.isLoading = false;
      },
    });
  }

  get filteredOperations(): OperationResponse[] {
    if (this.selectedFilter === "all") {
      return this.pendingOperations;
    }

    return this.pendingOperations.filter(
      (op) => op.operationType.toLowerCase() === this.selectedFilter,
    );
  }

  setFilter(
    filter: "all" | "deposit" | "withdrawal" | "transfer" | "payment",
  ): void {
    this.selectedFilter = filter;
  }

  viewOperationDetails(operation: OperationResponse): void {
    this.selectedOperation = operation;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedOperation = null;
  }

  approveOperation(operationId: number): void {
    this.agentService.approveOperation(operationId).subscribe({
      next: (operation) => {
        this.successMessage = "Operation approved successfully";
        this.pendingOperations = this.pendingOperations.filter(
          (op) => op.id !== operationId,
        );
        this.totalPendingCount = this.pendingOperations.length;

        if (this.modal) {
          this.modal.setSuccess("Operation approved successfully!");
        }

        setTimeout(() => {
          this.successMessage = "";
        }, 3000);
      },
      error: (error) => {
        const errorMsg = error.message || "Failed to approve operation";

        if (this.modal) {
          this.modal.setError(errorMsg);
        }
      },
    });
  }

  rejectOperation(operationId: number): void {
    this.agentService.rejectOperation(operationId).subscribe({
      next: (operation) => {
        this.successMessage = "Operation rejected successfully";
        this.pendingOperations = this.pendingOperations.filter(
          (op) => op.id !== operationId,
        );
        this.totalPendingCount = this.pendingOperations.length;

        if (this.modal) {
          this.modal.setSuccess("Operation rejected successfully!");
        }

        setTimeout(() => {
          this.successMessage = "";
        }, 3000);
      },
      error: (error) => {
        const errorMsg = error.message || "Failed to reject operation";

        if (this.modal) {
          this.modal.setError(errorMsg);
        }
      },
    });
  }

  refreshOperations(): void {
    this.loadPendingOperations();
    this.successMessage = "Operations refreshed";
    setTimeout(() => {
      this.successMessage = "";
    }, 2000);
  }

  logout(): void {
    this.authService.logout();
  }

  getStatusColor(status: Status): string {
    return this.agentService.getStatusColor(status);
  }

  getOperationTypeIcon(operationType: string): string {
    return this.agentService.getOperationTypeIcon(operationType);
  }

  formatCurrency(amount: number): string {
    return this.agentService.formatCurrency(amount);
  }

  formatDate(dateString: string): string {
    return this.agentService.formatDate(dateString);
  }

  getTimeAgo(dateString: string): string {
    return this.agentService.getTimeAgo(dateString);
  }
}
