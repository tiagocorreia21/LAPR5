import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ShippingAgentOrganizationDTO } from '../../models/shipping-agent-organization.model';

@Injectable({
  providedIn: 'root'
})
export class SaoService {

  private baseUrl = '/api/ShippingAgentOrganization';

  constructor(private http: HttpClient) {}

  getSaoList(): Observable<ShippingAgentOrganizationDTO[]> {
    return this.http.get<ShippingAgentOrganizationDTO[]>(this.baseUrl);
  }

  registerNewSao(newSao: ShippingAgentOrganizationDTO): Observable<ShippingAgentOrganizationDTO> {
    return this.http.post<ShippingAgentOrganizationDTO>(this.baseUrl, newSao);
  }

}
