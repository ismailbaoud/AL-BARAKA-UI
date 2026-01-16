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
      class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      (click)="closeModal()"
    >
      <div
        class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full"
        (click)="$event.stopPropagation()"
      >
        <!-- Header -->
        <div
          class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 rounded-t-2xl"
        >
          <div class="flex justify-between items-center">
            <div>
              <h2 class="text-2xl font-bold">Create New Operation</h2>
              <p class="text-sm text-blue-100 mt-1">
                Fill in the details below
              </p>
            </div>
            <button
              (click)="closeModal()"
              class="text-white hover:text-gray-200 transition"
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
        <form (ngSubmit)="onSubmit()" class="p-6 space-y-6">
          <!-- Operation Type -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              Operation Type <span class="text-red-500">*</span>
            </label>
            <div class="grid grid-cols-2 gap-3">
              <button
                type="button"
                *ngFor="let type of operationTypes"
                (click)="selectOperationType(type.value)"
                [class]="
                  selectedType === type.value
                    ? 'border-2 border-blue-600 bg-blue-50'
                    : 'border-2 border-gray-200 bg-white hover:border-blue-300'
                "
                class="p-4 rounded-lg transition duration-200 flex items-center space-x-3"
              >
                <span class="text-3xl">{{ type.icon }}</span>
                <div class="text-left">
                  <p class="font-semibold text-gray-800">{{ type.label }}</p>
                  <p class="text-xs text-gray-500">{{ type.description }}</p>
                </div>
              </button>
            </div>
            <p *ngIf="errors.operationType" class="text-red-500 text-sm mt-1">
              {{ errors.operationType }}
            </p>
          </div>

          <!-- Amount -->
          <div>
            <label
              for="amount"
              class="block text-sm font-semibold text-gray-700 mb-2"
            >
              Amount (DH) <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <span
                class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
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
                class="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition"
              />
            </div>
            <p *ngIf="errors.amount" class="text-red-500 text-sm mt-1">
              {{ errors.amount }}
            </p>
          </div>

          <!-- Account Destination (only for TRANSFER and PAYMENT) -->
          <div
            *ngIf="selectedType === 'TRANSFER' || selectedType === 'PAYMENT'"
          >
            <label
              for="accountDestination"
              class="block text-sm font-semibold text-gray-700 mb-2"
            >
              Destination Account
              <span *ngIf="selectedType === 'TRANSFER'" class="text-red-500"
                >*</span
              >
            </label>
            <input
              type="number"
              id="accountDestination"
              [(ngModel)]="accountDestination"
              name="accountDestination"
              placeholder="Enter destination account number"
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition"
            />
            <p
              *ngIf="errors.accountDestination"
              class="text-red-500 text-sm mt-1"
            >
              {{ errors.accountDestination }}
            </p>
          </div>

          <!-- Upload Document Section (only for amounts >= 20000) -->
          <!-- Upload Document Section (only if amount >= 20,000) -->
          <div
            *ngIf="amount && amount >= 20000"
            class="border-2 border-dashed border-blue-200 rounded-lg p-6 bg-blue-50"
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
                <h4 class="font-semibold text-blue-900 mb-1">
                  Document Upload Required
                </h4>
                <p class="text-sm text-blue-700 mb-3">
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
                    class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                  >
                    Choose File (Optional)
                  </button>
                  <p class="text-xs text-blue-600 mt-2">
                    PDF, PNG, JPG, DOC up to 10MB
                  </p>
                </div>

                <div
                  *ngIf="selectedFile"
                  class="flex items-center justify-between p-3 bg-white rounded-lg"
                >
                  <div class="flex items-center space-x-3">
                    <span class="text-2xl">📎</span>
                    <div>
                      <p class="text-sm font-medium text-gray-800">
                        {{ selectedFile.name }}
                      </p>
                      <p class="text-xs text-gray-500">
                        {{ formatFileSize(selectedFile.size) }}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    (click)="removeSelectedFile()"
                    class="text-red-500 hover:text-red-700"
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
          <div
            *ngIf="amount && amount < 20000"
            class="border-2 border-blue-200 rounded-lg p-4 bg-blue-50"
          >
            <div class="flex items-start space-x-3">
              <svg
                class="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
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
                <p class="text-sm text-blue-700">
                  Documents are optional for operations under 20,000 DH. You can
                  add them later if needed.
                </p>
              </div>
            </div>
          </div>

          <!-- Info message for amounts < 20000 -->
          <div
            *ngIf="amount && amount < 20000"
            class="border-2 border-gray-200 rounded-lg p-4 bg-gray-50"
          >
            <div class="flex items-start space-x-2">
              <svg
                class="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5"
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
              <p class="text-sm text-gray-600">
                Document upload is optional for amounts under 20,000 DH. You can
                add documents later if needed.
              </p>
            </div>
          </div>

          <!-- Error Message -->
          <div
            *ngIf="errorMessage"
            class="bg-red-50 border-l-4 border-red-500 p-4 rounded"
          >
            <div class="flex items-center">
              <svg
                class="w-5 h-5 text-red-500 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="text-sm text-red-600">{{ errorMessage }}</p>
            </div>
          </div>

          <!-- Success Message -->
          <div
            *ngIf="successMessage"
            class="bg-green-50 border-l-4 border-green-500 p-4 rounded"
          >
            <div class="flex items-center">
              <svg
                class="w-5 h-5 text-green-500 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="text-sm text-green-600">{{ successMessage }}</p>
            </div>
          </div>

          <!-- Footer Buttons -->
          <div class="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              (click)="closeModal()"
              [disabled]="isProcessing"
              class="px-6 py-2 rounded-lg text-gray-700 bg-white border-2 border-gray-300 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="isProcessing"
              class="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center"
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
              <svg
                *ngIf="isProcessing"
                class="animate-spin h-5 w-5 mr-2"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              {{ isProcessing ? "Creating..." : "Create Operation" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      /* Smooth animations */
      input:focus {
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      button:active {
        transform: scale(0.98);
      }
    `,
  ],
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
