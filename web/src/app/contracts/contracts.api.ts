import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_URL } from '../core/api-url';
import type { Contract } from './contract.model';

@Injectable({ providedIn: 'root' })
export class ContractsApi {
  private readonly http = inject(HttpClient);

  list(): Observable<Contract[]> {
    return this.http.get<Contract[]>(`${API_URL}/contracts`);
  }
}
