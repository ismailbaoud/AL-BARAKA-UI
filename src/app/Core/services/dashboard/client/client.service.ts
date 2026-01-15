import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ClientService {

  private apiUrl = 'http://localhost:8082/api/client';

  constructor(private http: HttpClient) { }

  createOperation(operationType: string, amount: number, accountDestination?: string): void {
    const payload: any = { operationType, amount };
    if (operationType === 'TRANSFER' && accountDestination) payload.accountDestination = accountDestination;

    console.log('Sending payload to backend:', payload);
    console.log(

      this.http.post<any>(`${this.apiUrl}/operations`, payload)
    );
    }

}
