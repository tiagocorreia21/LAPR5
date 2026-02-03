import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { VesselTypeDTO, VesselTypeEditDTO } from '../models/vessel-type.model';

@Injectable({
  providedIn: 'root'
})
export class VesselTypeService {
  private readonly apiUrl = '/api/VesselType';

  constructor(private http: HttpClient) {}

  // Get all vessel types
  async getAllVesselTypes(): Promise<VesselTypeDTO[]> {
    return lastValueFrom(this.http.get<VesselTypeDTO[]>(this.apiUrl));
  }

  // Get vessel type by ID
  async getVesselTypeById(id: string): Promise<VesselTypeDTO> {
    return lastValueFrom(this.http.get<VesselTypeDTO>(`${this.apiUrl}/${id}`));
  }

  // Get vessel type by name
  async getVesselTypeByName(name: string): Promise<VesselTypeDTO> {
    return lastValueFrom(this.http.get<VesselTypeDTO>(`${this.apiUrl}/name/${name}`));
  }

  // Create new vessel type
  async createVesselType(dto: VesselTypeDTO): Promise<VesselTypeDTO> {
    return lastValueFrom(this.http.post<VesselTypeDTO>(`${this.apiUrl}/CreateVesselType`, dto));
  }

  // Update existing vessel type
  async updateVesselType(id: string, dto: VesselTypeEditDTO): Promise<VesselTypeDTO> {
    return lastValueFrom(this.http.put<VesselTypeDTO>(`${this.apiUrl}/UpdateVesselType/${id}`, dto));
  }

  // Delete vessel type
  async deleteVesselType(id: string): Promise<void> {
    return lastValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }

  // Search vessel types by name and/or category
  async searchVesselTypes(name?: string, category?: string): Promise<VesselTypeDTO[]> {
    let params = new HttpParams();
    if (name) params = params.set('name', name);
    if (category) params = params.set('category', category);

    try {
      return await lastValueFrom(this.http.get<VesselTypeDTO[]>(`${this.apiUrl}/Search`, { params }));
    } catch (error: any) {
      // If 404, return empty array instead of throwing error
      if (error?.status === 404) {
        return [];
      }
      throw error;
    }
  }
}
