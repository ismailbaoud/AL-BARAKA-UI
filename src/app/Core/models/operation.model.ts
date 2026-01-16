/**
 * Operation and Document Models
 * Interfaces for agent operations management
 */

/**
 * Operation Type Enum
 */
export enum OperationType {
  DEPOSIT = "DEPOSIT",
  WITHDRAWAL = "WITHDRAWAL",
  TRANSFER = "TRANSFER",
  PAYMENT = "PAYMENT",
}

/**
 * Operation Status Enum
 */
export enum Status {
  PENDING = "PANDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  EXECUTED = "EXECUTED",
  FAILED = "FAILED",
}

/**
 * Document Response Interface
 */
export interface DocumentResponse {
  id: number;
  fileName: string;
  fileType: string;
  storagePath: string;
  createdAt: string; // ISO date string from backend
  operationId: number;
}

/**
 * Operation Response Interface
 */
export interface OperationResponse {
  id: number;
  operationType: OperationType;
  amount: number;
  status: Status;
  createdAt: string; // ISO date string from backend
  validatedAt?: string | null; // ISO date string from backend
  executedAt?: string | null; // ISO date string from backend
  documents: DocumentResponse[];
  message?: string | null;
  // Additional optional fields for display
  clientName?: string;
  accountNumber?: string;
  destinationAccount?: string;
}

/**
 * Operation Action Request
 */
export interface OperationActionRequest {
  operationId: number;
  message?: string;
}

/**
 * Operation Action Response
 */
export interface OperationActionResponse {
  success: boolean;
  message: string;
  operation?: OperationResponse;
}

/**
 * Pending Operations Response
 */
export interface PendingOperationsResponse {
  operations: OperationResponse[];
  total: number;
}

/**
 * Operation Creation Request
 */
export interface OperationCreateRequest {
  operationType: OperationType;
  amount: number;
  accountDestination?: number | null;
}

/**
 * Document Upload Request
 */
export interface DocumentRequest {
  file: File;
}
