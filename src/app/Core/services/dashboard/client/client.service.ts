import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../../../../environments/environment";

export interface OperationDocument {
  id: number;
  fileName: string;
  fileType: string;
  storagePath: string | null;
  createdAt: string | null;
  operationId: number | null;
}

export interface Operation {
  id: number;
  operationType: "DEPOSIT" | "WITHDRAWAL" | "TRANSFER";
  amount: number;
  status: "PANDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  validatedAt: string | null;
  executedAt: string | null;
  documents: OperationDocument[];
  message: string | null;
}
export type OperationsResponse = Operation[];

@Injectable({ providedIn: "root" })
export class ClientService {
  private apiUrl = `${environment.apiUrl}/api/client`;

  constructor(private http: HttpClient) {}

  createOperation(
    operationType: string,
    amount: number,
    accountDestination?: string,
  ): Observable<any> {
    const payload: any = { operationType, amount };
    if (operationType === "TRANSFER" && accountDestination)
      payload.accountDestination = accountDestination;

    console.log("Sending payload to backend:", payload);

    return this.http.post<any>(`${this.apiUrl}operations`, payload);
  }

  uploadFile(operationId: number, formData: FormData): Observable<any> {
    console.log(this.apiUrl);
    return this.http.post<any>(
      `${this.apiUrl}/operations/${operationId}/document`,
      formData,
    );
  }

  getOperationsList(): Observable<OperationsResponse> {
    return this.http.get<any>(`${this.apiUrl}/operations`);
  }
}
