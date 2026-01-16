import { Component, OnInit, ViewChild } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../../../Core/services/auth/auth.service";
import { ClientService } from "../../../Core/services/client/client.service";
import {
  OperationResponse,
  Status,
} from "../../../Core/models/operation.model";
import { ClientOperationDetailModalComponent } from "./client-operation-detail-modal.component";
import { CreateOperationModalComponent } from "./create-operation-modal.component";

@Component({
  selector: "app-client-dashboard",
  standalone: true,
  imports: [
    CommonModule,
    ClientOperationDetailModalComponent,
    CreateOperationModalComponent,
  ],
  templateUrl: "./client-dashboard.component.html",
  styleUrl: "./client-dashboard.component.css",
})
export class ClientDashboardComponent implements OnInit {
  @ViewChild(ClientOperationDetailModalComponent)
  modal!: ClientOperationDetailModalComponent;

  userName: string = "";
  userRole: string = "";

  // Operations data
  operations: OperationResponse[] = [];
  selectedOperation: OperationResponse | null = null;
  isModalOpen: boolean = false;
  isCreateModalOpen: boolean = false;

  // Inline upload state
  uploadingOperationId: number | null = null;
  selectedFiles: { [key: number]: File } = {};

  // Loading and error states
  isLoading: boolean = false;
  errorMessage: string = "";
  successMessage: string = "";

  // Statistics
  totalOperationsCount: number = 0;
  pendingCount: number = 0;
  approvedCount: number = 0;
  executedCount: number = 0;

  // Filter state
  selectedFilter: "all" | "pending" | "approved" | "rejected" | "executed" =
    "all";

  constructor(
    private authService: AuthService,
    private clientService: ClientService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user) {
      this.userName = user.fullName;
      this.userRole = user.role;
    }

    this.loadOperations();
  }

  loadOperations(): void {
    this.isLoading = true;
    this.errorMessage = "";

    this.clientService.getOperations().subscribe({
      next: (operations) => {
        this.operations = operations;
        this.totalOperationsCount = operations.length;
        this.calculateStatistics();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || "Failed to load operations";
        this.isLoading = false;
      },
    });
  }

  calculateStatistics(): void {
    this.pendingCount = this.operations.filter(
      (op) => op.status === Status.PENDING,
    ).length;
    this.approvedCount = this.operations.filter(
      (op) => op.status === Status.APPROVED,
    ).length;
    this.executedCount = this.operations.filter(
      (op) => op.status === Status.EXECUTED,
    ).length;
  }

  get filteredOperations(): OperationResponse[] {
    if (this.selectedFilter === "all") {
      return this.operations;
    }

    return this.operations.filter(
      (op) => op.status.toLowerCase() === this.selectedFilter,
    );
  }

  setFilter(
    filter: "all" | "pending" | "approved" | "rejected" | "executed",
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

  openCreateModal(): void {
    this.isCreateModalOpen = true;
  }

  closeCreateModal(): void {
    this.isCreateModalOpen = false;
  }

  onOperationCreated(): void {
    this.successMessage = "Operation created successfully!";
    this.loadOperations(); // Reload operations to show new operation

    setTimeout(() => {
      this.successMessage = "";
    }, 3000);
  }

  onDocumentUploaded(): void {
    this.successMessage = "Document uploaded successfully!";
    this.loadOperations(); // Reload operations to show updated documents

    setTimeout(() => {
      this.successMessage = "";
    }, 3000);
  }

  refreshOperations(): void {
    this.loadOperations();
    this.successMessage = "Operations refreshed";
    setTimeout(() => {
      this.successMessage = "";
    }, 2000);
  }

  logout(): void {
    this.authService.logout();
  }

  getStatusColor(status: Status): string {
    return this.clientService.getStatusColor(status);
  }

  getOperationTypeIcon(operationType: string): string {
    return this.clientService.getOperationTypeIcon(operationType);
  }

  formatCurrency(amount: number): string {
    return this.clientService.formatCurrency(amount);
  }

  formatDate(dateString: string): string {
    return this.clientService.formatDate(dateString);
  }

  getTimeAgo(dateString: string): string {
    return this.clientService.getTimeAgo(dateString);
  }

  // Inline file upload methods
  onInlineFileSelected(event: any, operationId: number): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file size (10MB max)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.errorMessage = "File size must be less than 10MB";
        setTimeout(() => {
          this.errorMessage = "";
        }, 3000);
        return;
      }

      // Validate file type
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/jpg",
        "image/png",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      if (!allowedTypes.includes(file.type)) {
        this.errorMessage =
          "Invalid file type. Only PDF, JPG, PNG, and DOC files are allowed";
        setTimeout(() => {
          this.errorMessage = "";
        }, 3000);
        return;
      }

      // Upload immediately
      this.uploadInlineFile(operationId, file);
    }
  }

  uploadInlineFile(operationId: number, file: File): void {
    this.uploadingOperationId = operationId;
    this.errorMessage = "";

    this.clientService.uploadDocument(operationId, file).subscribe({
      next: () => {
        this.successMessage = "Document uploaded successfully!";
        this.uploadingOperationId = null;
        this.loadOperations(); // Reload to show updated documents

        setTimeout(() => {
          this.successMessage = "";
        }, 3000);
      },
      error: (error) => {
        this.errorMessage = error.message || "Failed to upload document";
        this.uploadingOperationId = null;

        setTimeout(() => {
          this.errorMessage = "";
        }, 3000);
      },
    });
  }

  isUploading(operationId: number): boolean {
    return this.uploadingOperationId === operationId;
  }
}
