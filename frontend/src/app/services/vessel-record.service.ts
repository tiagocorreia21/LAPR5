import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { VesselRecordDTO, VesselRecordEditDTO } from '../models/vessel-record.model';

export type { VesselRecordDTO, VesselRecordEditDTO };

@Injectable({
  providedIn: 'root'
})
export class VesselRecordService {
  private readonly apiUrl = '/api/VesselRecord';

  constructor(private http: HttpClient) {}

  // Get all vessel records
  async getAllVesselRecords(): Promise<VesselRecordDTO[]> {
    return lastValueFrom(this.http.get<VesselRecordDTO[]>(this.apiUrl));
  }

  // Get vessel record by ID
  async getVesselRecordById(id: string): Promise<VesselRecordDTO> {
    return lastValueFrom(this.http.get<VesselRecordDTO>(`${this.apiUrl}/${id}`));
  }

  // Get vessel record by IMO number
  async getVesselRecordByImoNumber(imoNumber: string): Promise<VesselRecordDTO> {
    return lastValueFrom(this.http.get<VesselRecordDTO>(`${this.apiUrl}/imo/${imoNumber}`));
  }

  // Create new vessel record
  async createVesselRecord(dto: VesselRecordDTO): Promise<VesselRecordDTO> {
    return lastValueFrom(this.http.post<VesselRecordDTO>(`${this.apiUrl}/CreateVesselRecord`, dto));
  }

  // Update existing vessel record
  async updateVesselRecord(id: string, dto: VesselRecordEditDTO): Promise<VesselRecordDTO> {
    return lastValueFrom(this.http.put<VesselRecordDTO>(`${this.apiUrl}/UpdateVesselRecord/${id}`, dto));
  }

  // Delete vessel record
  async deleteVesselRecord(id: string): Promise<void> {
    return lastValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }

  // Search vessel records by IMO, name, or operator
  async searchVesselRecords(imoNumber?: string, name?: string, operatorName?: string): Promise<VesselRecordDTO[]> {
    let params = new HttpParams();
    if (imoNumber) params = params.set('imoNumber', imoNumber);
    if (name) params = params.set('name', name);
    if (operatorName) params = params.set('operatorName', operatorName);

    try {
      return await lastValueFrom(this.http.get<VesselRecordDTO[]>(`${this.apiUrl}/Search`, { params }));
    } catch (error: any) {
      // If 404, return empty array instead of throwing error
      if (error?.status === 404) {
        return [];
      }
      throw error;
    }
  }
}
