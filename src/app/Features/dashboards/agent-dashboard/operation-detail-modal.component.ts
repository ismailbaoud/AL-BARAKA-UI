import { Component, Input, Output, EventEmitter } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import {
  OperationResponse,
  OperationType,
  Status,
  DocumentResponse,
} from "../../../Core/models/operation.model";
import { AgentService } from "../../../Core/services/agent/agent.service";

@Component({
  selector: "app-operation-detail-modal",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      *ngIf="isOpen"
      class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      (click)="closeModal()"
    >
      <div
        class="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        (click)="$event.stopPropagation()"
      >
        <!-- Header -->
        <div
          class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center rounded-t-2xl"
        >
          <div class="flex items-center space-x-3">
            <span class="text-3xl">{{ getOperationIcon() }}</span>
            <div>
              <h2 class="text-2xl font-bold text-gray-800">
                Operation Details
              </h2>
              <p class="text-sm text-gray-500">ID: #{{ operation?.id }}</p>
            </div>
          </div>
          <button
            (click)="closeModal()"
            class="text-gray-400 hover:text-gray-600 transition"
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

        <!-- Content -->
        <div class="p-6 space-y-6" *ngIf="operation">
          <!-- Status Badge -->
          <div class="flex items-center justify-between">
            <span
              [class]="
                'px-4 py-2 rounded-full text-sm font-semibold border ' +
                agentService.getStatusColor(operation.status)
              "
            >
              {{ operation.status }}
            </span>
            <span class="text-sm text-gray-500">
              {{ agentService.getTimeAgo(operation.createdAt) }}
            </span>
          </div>

          <!-- Operation Info Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Operation Type -->
            <div class="bg-gray-50 p-4 rounded-lg">
              <p class="text-xs text-gray-600 mb-1">Operation Type</p>
              <p class="text-lg font-semibold text-gray-800">
                {{ operation.operationType }}
              </p>
            </div>

            <!-- Amount -->
            <div class="bg-gray-50 p-4 rounded-lg">
              <p class="text-xs text-gray-600 mb-1">Amount</p>
              <p class="text-lg font-semibold text-green-600">
                {{ agentService.formatCurrency(operation.amount) }}
              </p>
            </div>

            <!-- Created At -->
            <div class="bg-gray-50 p-4 rounded-lg">
              <p class="text-xs text-gray-600 mb-1">Created At</p>
              <p class="text-sm font-medium text-gray-800">
                {{ agentService.formatDate(operation.createdAt) }}
              </p>
            </div>

            <!-- Validated At -->
            <div class="bg-gray-50 p-4 rounded-lg">
              <p class="text-xs text-gray-600 mb-1">Validated At</p>
              <p class="text-sm font-medium text-gray-800">
                {{
                  operation.validatedAt
                    ? agentService.formatDate(operation.validatedAt)
                    : "Not yet validated"
                }}
              </p>
            </div>

            <!-- Client Name (if available) -->
            <div class="bg-gray-50 p-4 rounded-lg" *ngIf="operation.clientName">
              <p class="text-xs text-gray-600 mb-1">Client Name</p>
              <p class="text-sm font-medium text-gray-800">
                {{ operation.clientName }}
              </p>
            </div>

            <!-- Account Number (if available) -->
            <div
              class="bg-gray-50 p-4 rounded-lg"
              *ngIf="operation.accountNumber"
            >
              <p class="text-xs text-gray-600 mb-1">Account Number</p>
              <p class="text-sm font-medium text-gray-800">
                {{ operation.accountNumber }}
              </p>
            </div>
          </div>

          <!-- Message -->
          <div
            *ngIf="operation.message"
            class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded"
          >
            <p class="text-xs text-blue-600 mb-1 font-semibold">Message</p>
            <p class="text-sm text-gray-700">{{ operation.message }}</p>
          </div>

          <!-- Documents Section -->
          <div *ngIf="operation.documents && operation.documents.length > 0">
            <h3 class="text-lg font-semibold text-gray-800 mb-3">
              Documents ({{ operation.documents.length }})
            </h3>
            <div class="space-y-2">
              <div
                *ngFor="let doc of operation.documents"
                class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div class="flex items-center space-x-3">
                  <span class="text-2xl">📄</span>
                  <div>
                    <p class="text-sm font-medium text-gray-800">
                      {{ doc.fileName }}
                    </p>
                    <p class="text-xs text-gray-500">
                      {{ doc.fileType }} •
                      {{ agentService.formatDate(doc.createdAt) }}
                    </p>
                  </div>
                </div>
                <button
                  (click)="downloadDocument(doc.id, doc.fileName)"
                  class="px-3 py-1 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                >
                  Download
                </button>
              </div>
            </div>
          </div>

          <!-- No Documents -->
          <div
            *ngIf="!operation.documents || operation.documents.length === 0"
            class="text-center py-8 bg-gray-50 rounded-lg"
          >
            <span class="text-4xl">📭</span>
            <p class="text-sm text-gray-500 mt-2">No documents attached</p>
          </div>

          <!-- Loading State -->
          <div *ngIf="isProcessing" class="text-center py-4">
            <div
              class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"
            ></div>
            <p class="text-sm text-gray-600 mt-2">Processing...</p>
          </div>

          <!-- Error Message -->
          <div
            *ngIf="errorMessage"
            class="bg-red-50 border-l-4 border-red-500 p-4 rounded"
          >
            <p class="text-sm text-red-600">{{ errorMessage }}</p>
          </div>

          <!-- Success Message -->
          <div
            *ngIf="successMessage"
            class="bg-green-50 border-l-4 border-green-500 p-4 rounded"
          >
            <p class="text-sm text-green-600">{{ successMessage }}</p>
          </div>
        </div>

        <!-- Footer Actions (for operations with documents) -->
        <div
          *ngIf="operation && hasDocuments()"
          class="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-2xl"
        >
          <div class="flex justify-end space-x-3">
            <button
              (click)="closeModal()"
              [disabled]="isProcessing"
              class="px-6 py-2 rounded-lg text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Cancel
            </button>
            <button
              (click)="onReject()"
              [disabled]="isProcessing"
              class="px-6 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center"
            >
              <svg
                class="w-5 h-5 mr-2"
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
              Reject
            </button>
            <button
              (click)="onApprove()"
              [disabled]="isProcessing"
              class="px-6 py-2 rounded-lg text-white bg-green-600 hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center"
            >
              <svg
                class="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Approve
            </button>
          </div>
        </div>

        <!-- Footer Info (for operations without documents) -->
        <div
          *ngIf="operation && !hasDocuments()"
          class="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-2xl"
        >
          <div
            class="mb-3 p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded"
          >
            <div class="flex items-center">
              <svg
                class="w-5 h-5 text-yellow-500 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="text-sm text-yellow-800 font-medium">
                This operation has no documents uploaded. Documents are required
                to approve or reject.
              </p>
            </div>
          </div>
          <div class="flex justify-end">
            <button
              (click)="closeModal()"
              class="px-6 py-2 rounded-lg text-white bg-gray-600 hover:bg-gray-700 transition font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      /* Custom scrollbar */
      :host ::ng-deep {
        scrollbar-width: thin;
        scrollbar-color: #10b981 #ecfdf5;
      }

      :host ::ng-deep ::-webkit-scrollbar {
        width: 8px;
      }

      :host ::ng-deep ::-webkit-scrollbar-track {
        background: #f3f4f6;
      }

      :host ::ng-deep ::-webkit-scrollbar-thumb {
        background: #10b981;
        border-radius: 4px;
      }

      :host ::ng-deep ::-webkit-scrollbar-thumb:hover {
        background: #059669;
      }
    `,
  ],
})
export class OperationDetailModalComponent {
  @Input() operation: OperationResponse | null = null;
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() approve = new EventEmitter<number>();
  @Output() reject = new EventEmitter<number>();

  isProcessing: boolean = false;
  errorMessage: string = "";
  successMessage: string = "";

  constructor(public agentService: AgentService) {}

  hasDocuments(): boolean {
    return !!(this.operation?.documents && this.operation.documents.length > 0);
  }

  closeModal(): void {
    if (!this.isProcessing) {
      this.errorMessage = "";
      this.successMessage = "";
      this.close.emit();
    }
  }

  onApprove(): void {
    if (!this.operation || this.isProcessing) return;

    this.isProcessing = true;
    this.errorMessage = "";
    this.successMessage = "";
    this.approve.emit(this.operation.id);
  }

  onReject(): void {
    if (!this.operation || this.isProcessing) return;

    this.isProcessing = true;
    this.errorMessage = "";
    this.successMessage = "";
    this.reject.emit(this.operation.id);
  }

  setProcessing(processing: boolean): void {
    this.isProcessing = processing;
  }

  setError(message: string): void {
    this.errorMessage = message;
    this.isProcessing = false;
  }

  setSuccess(message: string): void {
    this.successMessage = message;
    this.isProcessing = false;
    // Auto close after 2 seconds on success
    setTimeout(() => {
      this.closeModal();
    }, 2000);
  }

  downloadDocument(documentId: number, fileName: string): void {
    this.agentService.downloadDocument(documentId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.errorMessage = "Failed to download document";
      },
    });
  }

  getOperationIcon(): string {
    if (!this.operation) return "📄";
    return this.agentService.getOperationTypeIcon(this.operation.operationType);
  }
}
