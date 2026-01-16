import { Component, Output, EventEmitter, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import {
  OperationType,
  OperationCreateRequest,
} from "../../../Core/models/operation.model";
import { ClientService } from "../../../Core/services/client/client.service";

@Component({
  selector: "app-create-operation-modal",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      *ngIf="isOpen"
      class="modal-overlay animate-fadeIn"
      (click)="closeModal()"
    >
      <div class="modal animate-scaleIn" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="modal-header bg-gradient-to-r from-blue-600 to-indigo-600">
          <div class="flex justify-between items-center">
            <div>
              <h2 class="text-2xl font-bold text-white">
                Create New Operation
              </h2>
              <p class="text-sm text-blue-100 mt-1">
                Fill in the details to create your banking operation
              </p>
            </div>
            <button
              type="button"
              (click)="closeModal()"
              class="text-white hover:text-blue-100 transition"
            >
              <svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        <!-- Form Content -->
        <form (ngSubmit)="onSubmit()" class="modal-body space-y-6">
          <!-- Operation Type -->
          <div class="form-group">
            <label class="form-label">
              <span class="flex items-center">
                <svg
                  class="w-4 h-4 mr-1.5 text-slate-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                Operation Type <span class="text-red-600">*</span>
              </span>
            </label>
            <div class="grid grid-cols-2 gap-3">
              <button
                type="button"
                *ngFor="let type of operationTypes"
                (click)="selectOperationType(type.value)"
                [class]="
                  selectedType === type.value
                    ? 'border-2 border-blue-600 bg-blue-50'
                    : 'border-2 border-slate-300 bg-white hover:border-blue-400'
                "
                class="p-4 rounded-lg transition duration-200 flex items-center space-x-3 group"
              >
                <div
                  class="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center group-hover:from-blue-200 group-hover:to-indigo-200 transition"
                >
                  <svg
                    class="w-6 h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div class="text-left flex-1">
                  <p class="font-semibold text-slate-900">{{ type.label }}</p>
                  <p class="text-xs text-slate-600">{{ type.description }}</p>
                </div>
              </button>
            </div>
            <p *ngIf="errors.operationType" class="form-error">
              {{ errors.operationType }}
            </p>
          </div>

          <!-- Amount -->
          <div class="form-group">
            <label for="amount" class="form-label">
              <span class="flex items-center">
                <svg
                  class="w-4 h-4 mr-1.5 text-slate-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                Amount (DH) <span class="text-red-600">*</span>
              </span>
            </label>
            <div class="relative">
              <span
                class="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 font-semibold"
              >
                DH
              </span>
              <input
                type="number"
                id="amount"
                [(ngModel)]="amount"
                name="amount"
                step="0.01"
                min="0"
                placeholder="0.00"
                class="form-input pl-12"
              />
            </div>
            <p *ngIf="errors.amount" class="form-error">
              {{ errors.amount }}
            </p>
          </div>

          <!-- Account Destination (only for TRANSFER and PAYMENT) -->
          <div
            *ngIf="selectedType === 'TRANSFER' || selectedType === 'PAYMENT'"
            class="form-group"
          >
            <label for="accountDestination" class="form-label">
              <span class="flex items-center">
                <svg
                  class="w-4 h-4 mr-1.5 text-slate-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
                Destination Account
                <span
                  *ngIf="selectedType === 'TRANSFER'"
                  class="text-red-600 ml-1"
                  >*</span
                >
              </span>
            </label>
            <input
              type="number"
              id="accountDestination"
              [(ngModel)]="accountDestination"
              name="accountDestination"
              placeholder="Enter destination account number"
              class="form-input"
            />
            <p *ngIf="errors.accountDestination" class="form-error">
              {{ errors.accountDestination }}
            </p>
          </div>

          <!-- Upload Document Section (only if amount >= 20,000) -->
          <div
            *ngIf="amount && amount >= 20000"
            class="border-2 border-dashed border-blue-300 rounded-lg p-6 bg-blue-50"
          >
            <div class="flex items-start space-x-3">
              <svg
                class="w-6 h-6 text-blue-600 flex-shrink-0 mt-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div class="flex-1">
                <h4 class="font-bold text-blue-900 mb-1">
                  Document Upload Required
                </h4>
                <p class="text-sm text-blue-800 mb-4">
                  Operations with amounts 20,000 DH or more require a supporting
                  document. You can upload it now or later.
                </p>

                <input
                  #fileInput
                  type="file"
                  (change)="onFileSelected($event)"
                  class="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />

                <div *ngIf="!selectedFile">
                  <button
                    type="button"
                    (click)="fileInput.click()"
                    class="btn btn-primary text-sm"
                  >
                    <svg
                      class="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    Choose File (Optional)
                  </button>
                  <p class="text-xs text-blue-700 font-medium mt-2">
                    PDF, PNG, JPG, DOC up to 10MB
                  </p>
                </div>

                <div
                  *ngIf="selectedFile"
                  class="flex items-center justify-between p-4 bg-white rounded-lg border border-blue-200 shadow-sm"
                >
                  <div class="flex items-center space-x-3">
                    <div
                      class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center"
                    >
                      <svg
                        class="w-6 h-6 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-slate-900">
                        {{ selectedFile.name }}
                      </p>
                      <p class="text-xs text-slate-600">
                        {{ formatFileSize(selectedFile.size) }}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    (click)="removeSelectedFile()"
                    class="text-red-500 hover:text-red-700 transition"
                  >
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Info message when amount < 20,000 -->
          <div *ngIf="amount && amount < 20000" class="alert alert-info">
            <svg
              class="w-5 h-5 text-blue-600 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p class="text-sm">
              Documents are optional for operations under 20,000 DH. You can add
              them later if needed.
            </p>
          </div>

          <!-- Error Message -->
          <div *ngIf="errorMessage" class="alert alert-error animate-slideUp">
            <svg
              class="w-5 h-5 text-red-500 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p class="text-sm">{{ errorMessage }}</p>
          </div>

          <!-- Success Message -->
          <div
            *ngIf="successMessage"
            class="alert alert-success animate-slideUp"
          >
            <svg
              class="w-5 h-5 text-green-500 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p class="text-sm">{{ successMessage }}</p>
          </div>

          <!-- Footer Buttons -->
          <div class="modal-footer">
            <button
              type="button"
              (click)="closeModal()"
              [disabled]="isProcessing"
              class="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="isProcessing"
              class="btn btn-primary"
            >
              <svg
                *ngIf="!isProcessing"
                class="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span class="spinner mr-2" *ngIf="isProcessing"></span>
              {{ isProcessing ? "Creating..." : "Create Operation" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [],
})
export class CreateOperationModalComponent {
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() operationCreated = new EventEmitter<void>();

  // Form fields
  selectedType: OperationType | null = null;
  amount: number | null = null;
  accountDestination: number | null = null;
  selectedFile: File | null = null;

  // State
  isProcessing: boolean = false;
  errorMessage: string = "";
  successMessage: string = "";
  errors: {
    operationType?: string;
    amount?: string;
    accountDestination?: string;
  } = {};

  // Operation types configuration
  operationTypes = [
    {
      value: OperationType.DEPOSIT,
      label: "Deposit",
      icon: "💰",
      description: "Add money to account",
    },
    {
      value: OperationType.WITHDRAWAL,
      label: "Withdrawal",
      icon: "💸",
      description: "Withdraw money",
    },
    {
      value: OperationType.TRANSFER,
      label: "Transfer",
      icon: "🔄",
      description: "Transfer to another account",
    },
    {
      value: OperationType.PAYMENT,
      label: "Payment",
      icon: "💳",
      description: "Make a payment",
    },
  ];

  constructor(private clientService: ClientService) {}

  selectOperationType(type: OperationType): void {
    this.selectedType = type;
    this.errors.operationType = undefined;

    // Clear destination account if not needed
    if (type !== OperationType.TRANSFER && type !== OperationType.PAYMENT) {
      this.accountDestination = null;
      this.errors.accountDestination = undefined;
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file size (10MB max)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.errorMessage = "File size must be less than 10MB";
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
        return;
      }

      this.selectedFile = file;
      this.errorMessage = "";
    }
  }

  removeSelectedFile(): void {
    this.selectedFile = null;
  }

  validateForm(): boolean {
    this.errors = {};
    let isValid = true;

    // Validate operation type
    if (!this.selectedType) {
      this.errors.operationType = "Please select an operation type";
      isValid = false;
    }

    // Validate amount
    if (!this.amount || this.amount <= 0) {
      this.errors.amount = "Please enter a valid amount greater than 0";
      isValid = false;
    }

    // Validate destination account for TRANSFER
    if (this.selectedType === OperationType.TRANSFER) {
      if (!this.accountDestination) {
        this.errors.accountDestination =
          "Destination account is required for transfers";
        isValid = false;
      }
    }

    return isValid;
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isProcessing = true;
    this.errorMessage = "";
    this.successMessage = "";

    const request: OperationCreateRequest = {
      operationType: this.selectedType!,
      amount: this.amount!,
      accountDestination: this.accountDestination,
    };

    this.clientService.createOperation(request).subscribe({
      next: (operation) => {
        // If there's a file selected, upload it
        if (this.selectedFile) {
          this.uploadDocument(operation.id);
        } else {
          this.successMessage = "Operation created successfully!";
          this.isProcessing = false;
          this.operationCreated.emit();

          // Auto close after 2 seconds
          setTimeout(() => {
            this.closeModal();
          }, 2000);
        }
      },
      error: (error) => {
        this.errorMessage = error.message || "Failed to create operation";
        this.isProcessing = false;
      },
    });
  }

  uploadDocument(operationId: number): void {
    if (!this.selectedFile) return;

    this.clientService
      .uploadDocument(operationId, this.selectedFile)
      .subscribe({
        next: () => {
          this.successMessage =
            "Operation created and document uploaded successfully!";
          this.isProcessing = false;
          this.operationCreated.emit();

          // Auto close after 2 seconds
          setTimeout(() => {
            this.closeModal();
          }, 2000);
        },
        error: (error) => {
          this.successMessage = "Operation created but document upload failed";
          this.errorMessage = error.message || "Failed to upload document";
          this.isProcessing = false;
          this.operationCreated.emit();

          // Auto close after 3 seconds
          setTimeout(() => {
            this.closeModal();
          }, 3000);
        },
      });
  }

  closeModal(): void {
    if (!this.isProcessing) {
      this.resetForm();
      this.close.emit();
    }
  }

  resetForm(): void {
    this.selectedType = null;
    this.amount = null;
    this.accountDestination = null;
    this.selectedFile = null;
    this.errorMessage = "";
    this.successMessage = "";
    this.errors = {};
    this.isProcessing = false;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  }
}
