import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Pagination } from '../shared/pagination';
import { ClaimCard } from './claim-card';
import { ClaimsApi } from './claims.api';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-claims-page',
  imports: [ClaimCard, Pagination, RouterLink],
  templateUrl: './claims-page.html',
})
export class ClaimsPage {
  private readonly claimsApi = inject(ClaimsApi);

  protected readonly page = signal(1);

  protected readonly claims = rxResource({
    params: () => ({ page: this.page(), limit: PAGE_SIZE }),
    stream: ({ params }) => this.claimsApi.list(params),
  });

  protected readonly pageCount = computed(() =>
    this.claims.hasValue() ? Math.max(1, Math.ceil(this.claims.value().total / PAGE_SIZE)) : 1,
  );
}
