import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { RunScheduleRequestDto, RunScheduleResponseDto } from '../models/scheduling-playground.model';

@Injectable({
  providedIn: 'root'
})
export class SchedulingService {
  private readonly apiUrl = '/api/scheduling';

  constructor(private http: HttpClient) {}

  async runSchedule(request: RunScheduleRequestDto): Promise<RunScheduleResponseDto> {
    return lastValueFrom(
      this.http.post<RunScheduleResponseDto>(`${this.apiUrl}/playground/run`, request)
    );
  }

  async getAvailableAlgorithms(): Promise<{ algorithms: any[] }> {
    return lastValueFrom(
      this.http.get<{ algorithms: any[] }>(`${this.apiUrl}/algorithms`)
    );
  }
}
