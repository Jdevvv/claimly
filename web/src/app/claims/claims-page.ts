import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ContractsApi } from '../contracts/contracts.api';
import { ClaimStatusBadge } from './claim-status-badge';
import { CLAIM_STATUS_LABELS, CLAIM_TYPE_LABELS } from './claim.model';
import { ClaimsApi } from './claims.api';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-claims-page',
  imports: [ClaimStatusBadge, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './claims-page.html',
})
export class ClaimsPage {
  private readonly claimsApi = inject(ClaimsApi);
  private readonly contractsApi = inject(ContractsApi);

  protected readonly typeLabels = CLAIM_TYPE_LABELS;
  protected readonly statusLabels = CLAIM_STATUS_LABELS;

  protected readonly page = signal(1);

  protected readonly claims = rxResource({
    params: () => ({ page: this.page(), limit: PAGE_SIZE }),
    stream: ({ params }) => this.claimsApi.list(params),
  });

  private readonly contracts = rxResource({ stream: () => this.contractsApi.list() });

  // the claim only has a contract id, but customers know their contract by its number
  // hasValue() matters, reading value() on a failed resource throws
  protected readonly contractNumbers = computed(
    () =>
      new Map(
        this.contracts.hasValue()
          ? this.contracts.value().map((contract) => [contract.id, contract.number])
          : [],
      ),
  );

  protected readonly pageCount = computed(() =>
    this.claims.hasValue() ? Math.max(1, Math.ceil(this.claims.value().total / PAGE_SIZE)) : 1,
  );
}
