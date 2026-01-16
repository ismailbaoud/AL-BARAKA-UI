import { Component, Input, Output, EventEmitter } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import {
  OperationResponse,
  OperationType,
  Status,
  DocumentResponse,
} from "../../../Core/models/operation.model";
import { ClientService } from "../../../Core/services/client/client.service";

@Component({
  selector: "app-client-operation-detail-modal",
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
                clientService.getStatusColor(operation.status)
              "
            >
              {{ operation.status }}
            </span>
            <span class="text-sm text-gray-500">
              {{ clientService.getTimeAgo(operation.createdAt) }}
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
                {{ clientService.formatCurrency(operation.amount) }}
              </p>
            </div>

            <!-- Created At -->
            <div class="bg-gray-50 p-4 rounded-lg">
              <p class="text-xs text-gray-600 mb-1">Created At</p>
              <p class="text-sm font-medium text-gray-800">
                {{ clientService.formatDate(operation.createdAt) }}
              </p>
            </div>

            <!-- Validated At -->
            <div class="bg-gray-50 p-4 rounded-lg">
              <p class="text-xs text-gray-600 mb-1">Validated At</p>
              <p class="text-sm font-medium text-gray-800">
                {{
                  operation.validatedAt
                    ? clientService.formatDate(operation.validatedAt)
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
          <div>
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-lg font-semibold text-gray-800">
                Documents
                <span
                  *ngIf="operation.documents && operation.documents.length > 0"
                  class="text-sm font-normal text-gray-500"
                  >({{ operation.documents.length }})</span
                >
              </h3>
            </div>

            <!-- Existing Documents -->
            <div
              *ngIf="operation.documents && operation.documents.length > 0"
              class="space-y-2 mb-4"
            >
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
                      {{ clientService.formatDate(doc.createdAt) }}
                    </p>
                  </div>
                </div>
                <button
                  (click)="downloadDocument(doc.id, doc.fileName)"
                  class="px-3 py-1 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                >
                  Download
                </button>
              </div>
            </div>

            <!-- Upload Document Section (only for PENDING operations) -->
            <div *ngIf="isPending()" class="space-y-3">
              <div class="border-t border-gray-200 pt-4">
                <h4 class="text-md font-semibold text-gray-800 mb-3">
                  Upload Supporting Document
                </h4>

                <!-- Information note for high-value operations -->
                <div
                  *ngIf="operation.amount >= 20000"
                  class="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded mb-4"
                >
                  <div class="flex items-start">
                    <svg
                      class="w-5 h-5 text-yellow-500 mr-2 flex-shrink-0 mt-0.5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    <div>
                      <p class="text-sm text-yellow-800 font-medium">
                        Document Required
                      </p>
                      <p class="text-xs text-yellow-700 mt-1">
                        Operations of 20,000 DH or more require supporting
                        documents for agent validation.
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Information note for lower-value operations -->
                <div
                  *ngIf="operation.amount < 20000"
                  class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-4"
                >
                  <div class="flex items-start">
                    <svg
                      class="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5"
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
                    <div>
                      <p class="text-sm text-blue-800 font-medium">
                        Optional Document
                      </p>
                      <p class="text-xs text-blue-700 mt-1">
                        Documents are optional for operations under 20,000 DH,
                        but you can add supporting documents if needed.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div
                class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition"
              >
                <input
                  #fileInput
                  type="file"
                  (change)="onFileSelected($event)"
                  class="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />

                <div
                  *ngIf="!selectedFile"
                  (click)="fileInput.click()"
                  class="cursor-pointer"
                >
                  <svg
                    class="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <p class="mt-2 text-sm text-gray-600">
                    <span class="font-semibold text-blue-600"
                      >Click to upload</span
                    >
                    or drag and drop
                  </p>
                  <p class="text-xs text-gray-500 mt-1">
                    PDF, PNG, JPG, DOC up to 10MB
                  </p>
                </div>

                <div *ngIf="selectedFile" class="space-y-3">
                  <div
                    class="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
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
                  <button
                    (click)="uploadSelectedFile()"
                    [disabled]="isUploading"
                    class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    <svg
                      *ngIf="!isUploading"
                      class="w-5 h-5 mr-2"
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
                    <svg
                      *ngIf="isUploading"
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
                    {{ isUploading ? "Uploading..." : "Upload Document" }}
                  </button>
                </div>
              </div>
            </div>

            <!-- No Documents Message (for non-pending operations) -->
            <div
              *ngIf="
                (!operation.documents || operation.documents.length === 0) &&
                !isPending()
              "
              class="text-center py-8 bg-gray-50 rounded-lg"
            >
              <span class="text-4xl">📭</span>
              <p class="text-sm text-gray-500 mt-2">
                No documents were attached to this operation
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
        </div>

        <!-- Footer -->
        <div
          class="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-2xl"
        >
          <div class="flex justify-end">
            <button
              (click)="closeModal()"
              [disabled]="isUploading"
              class="px-6 py-2 rounded-lg text-white bg-gray-600 hover:bg-gray-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
        scrollbar-color: #3b82f6 #eff6ff;
      }

      :host ::ng-deep ::-webkit-scrollbar {
        width: 8px;
      }

      :host ::ng-deep ::-webkit-scrollbar-track {
        background: #f3f4f6;
      }

      :host ::ng-deep ::-webkit-scrollbar-thumb {
        background: #3b82f6;
        border-radius: 4px;
      }

      :host ::ng-deep ::-webkit-scrollbar-thumb:hover {
        background: #2563eb;
      }
    `,
  ],
})
export class ClientOperationDetailModalComponent {
  @Input() operation: OperationResponse | null = null;
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() documentUploaded = new EventEmitter<void>();

  selectedFile: File | null = null;
  isUploading: boolean = false;
  errorMessage: string = "";
  successMessage: string = "";

  constructor(public clientService: ClientService) {}

  isPending(): boolean {
    if (!this.operation) return false;
    const statusString = String(this.operation.status);
    return statusString === "PANDING";
  }

  refreshOperationData(): void {
    if (!this.operation) return;

    this.clientService.getOperationById(this.operation.id).subscribe({
      next: (updatedOperation) => {
        this.operation = updatedOperation;
      },
      error: (error) => {
        console.error("Failed to refresh operation data:", error);
      },
    });
  }

  closeModal(): void {
    if (!this.isUploading) {
      this.errorMessage = "";
      this.successMessage = "";
      this.selectedFile = null;
      this.close.emit();
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file size (10MB max)
      const maxSize = 10 * 1024 * 1024; // 10MB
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
    this.errorMessage = "";
  }

  uploadSelectedFile(): void {
    if (!this.selectedFile || !this.operation) return;

    this.isUploading = true;
    this.errorMessage = "";
    this.successMessage = "";

    this.clientService
      .uploadDocument(this.operation.id, this.selectedFile)
      .subscribe({
        next: (response) => {
          this.successMessage =
            "Document uploaded successfully! You can add more documents.";
          this.isUploading = false;
          this.selectedFile = null;

          // Refresh operation data to show new document
          this.refreshOperationData();

          // Emit event to parent to refresh operations list
          this.documentUploaded.emit();

          // Clear success message after 3 seconds but keep modal open
          setTimeout(() => {
            this.successMessage = "";
          }, 3000);
        },
        error: (error) => {
          this.errorMessage = error.message || "Failed to upload document";
          this.isUploading = false;
        },
      });
  }

  downloadDocument(documentId: number, fileName: string): void {
    this.clientService.downloadDocument(documentId).subscribe({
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
    return this.clientService.getOperationTypeIcon(
      this.operation.operationType,
    );
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  }
}
