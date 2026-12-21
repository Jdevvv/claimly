import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_URL } from '../core/api-url';
import type { Claim, ClaimPage, ClaimStatus, NewClaim, NextStatus } from './claim.model';

export interface ListClaimsParams {
  page: number;
  limit: number;
  status?: ClaimStatus;
}

@Injectable({ providedIn: 'root' })
export class ClaimsApi {
  private readonly http = inject(HttpClient);

  list({ page, limit, status }: ListClaimsParams): Observable<ClaimPage> {
    // leave status out when it's not set, or HttpClient would send status=undefined
    const params = { page, limit, ...(status && { status }) };
    return this.http.get<ClaimPage>(`${API_URL}/claims`, { params });
  }

  declare(claim: NewClaim): Observable<Claim> {
    return this.http.post<Claim>(`${API_URL}/claims`, claim);
  }

  changeStatus(claimId: string, status: NextStatus): Observable<Claim> {
    return this.http.patch<Claim>(`${API_URL}/claims/${claimId}/status`, { status });
  }
}
