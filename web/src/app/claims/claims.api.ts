import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_URL } from '../core/api-url';
import type { Claim, ClaimPage, NewClaim } from './claim.model';

@Injectable({ providedIn: 'root' })
export class ClaimsApi {
  private readonly http = inject(HttpClient);

  list(params: { page: number; limit: number }): Observable<ClaimPage> {
    return this.http.get<ClaimPage>(`${API_URL}/claims`, { params });
  }

  declare(claim: NewClaim): Observable<Claim> {
    return this.http.post<Claim>(`${API_URL}/claims`, claim);
  }
}
