import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WaitlistLead } from '../models/waitlist-lead';

export interface CreateLeadResponse {
  message: string;
  lead: WaitlistLead;
}

@Injectable({
  providedIn: 'root',
})
export class WaitlistService {
  private readonly apiUrl = '/api/waitlist';

  constructor(private readonly http: HttpClient) {}

  list(filters?: { platform?: string; status?: string; q?: string }): Observable<WaitlistLead[]> {
    let params = new HttpParams();
    if (filters?.platform) params = params.set('platform', filters.platform);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.q) params = params.set('q', filters.q);

    return this.http.get<WaitlistLead[]>(this.apiUrl, { params });
  }

  findById(id: number): Observable<WaitlistLead> {
    return this.http.get<WaitlistLead>(`${this.apiUrl}/${id}`);
  }

  create(lead: Partial<WaitlistLead>): Observable<CreateLeadResponse> {
    return this.http.post<CreateLeadResponse>(this.apiUrl, lead);
  }

  update(id: number, lead: Partial<WaitlistLead>): Observable<{ message: string; lead: WaitlistLead }> {
    return this.http.put<{ message: string; lead: WaitlistLead }>(`${this.apiUrl}/${id}`, lead);
  }

  remove(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
