import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Campaign, CreateCampaignRequest } from '../models/campaign';

@Injectable({ providedIn: 'root' })
export class CampaignService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<Campaign[]> {
    return this.http.get<Campaign[]>('/api/campaigns');
  }

  getById(id: number): Observable<Campaign> {
    return this.http.get<Campaign>(`/api/campaigns/${id}`);
  }

  create(request: CreateCampaignRequest): Observable<Campaign> {
    return this.http.post<Campaign>('/api/campaigns', request);
  }
}
