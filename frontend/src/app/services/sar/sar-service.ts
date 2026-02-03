import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ShippingAgentRepresentativeDTO } from '../../models/shipping-agent-representative.model';

// Re-export for convenience in tests
export type { ShippingAgentRepresentativeDTO } from '../../models/shipping-agent-representative.model';

@Injectable({
  providedIn: 'root'
})
export class SarService {

  private baseUrl = '/api/ShippingAgentRepresentative';

  constructor(private http: HttpClient) {}

  getSarList() : Observable<ShippingAgentRepresentativeDTO[]> {
    return this.http.get<ShippingAgentRepresentativeDTO[]>(this.baseUrl);
  }

  registerNewSar(newSar: ShippingAgentRepresentativeDTO) : Observable<ShippingAgentRepresentativeDTO> {
    return this.http.post<ShippingAgentRepresentativeDTO>(this.baseUrl, newSar);
  }

  getSarById(sarId: number): Observable<ShippingAgentRepresentativeDTO> {
    const url = `${this.baseUrl}/${sarId}`;
    return this.http.get<ShippingAgentRepresentativeDTO>(url);
  }

  getSarByEmail(email: string): Observable<ShippingAgentRepresentativeDTO> {
    const url = `${this.baseUrl}/byEmail`;
    return this.http.get<ShippingAgentRepresentativeDTO>(url, {
      params: { email }
    });
  }

  updateShippingAgentRepresentative(sarId: number, dto: ShippingAgentRepresentativeDTO): Observable<ShippingAgentRepresentativeDTO> {
    const url = `${this.baseUrl}/update/${sarId}`;
    return this.http.put<ShippingAgentRepresentativeDTO>(url, dto);
  }

  updateShippingAgentRepresentativeByEmail(email: string, dto: ShippingAgentRepresentativeDTO): Observable<ShippingAgentRepresentativeDTO> {

    return new Observable(observer => {
      this.getSarByEmail(email).subscribe({
        next: (sar) => {

          const url = `${this.baseUrl}/update/${sar.id}`;
          this.http.put<ShippingAgentRepresentativeDTO>(url, dto).subscribe({
            next: (updated) => {
              observer.next(updated);
              observer.complete();
            },
            error: (err) => {
              observer.error(err);
            }
          });
        },
        error: (err) => {
          observer.error(err);
        }
      });
    });
  }

}
