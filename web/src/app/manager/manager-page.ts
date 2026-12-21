import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { ClaimCard } from '../claims/claim-card';
import {
  CLAIM_STATUS_LABELS,
  type Claim,
  type ClaimStatus,
  type NextStatus,
} from '../claims/claim.model';
import { ClaimsApi } from '../claims/claims.api';
import { apiErrorMessage } from '../core/api-error';
import { Pagination } from '../shared/pagination';

const PAGE_SIZE = 10;

const ACTION_LABELS: Record<NextStatus, string> = {
  IN_REVIEW: "Mettre à l'étude",
  ACCEPTED: 'Accepter',
  REJECTED: 'Refuser',
  CLOSED: 'Clôturer',
};

@Component({
  selector: 'app-manager-page',
  imports: [ClaimCard, Pagination],
  templateUrl: './manager-page.html',
})
export class ManagerPage {
  private readonly claimsApi = inject(ClaimsApi);

  protected readonly statuses = Object.entries(CLAIM_STATUS_LABELS) as [ClaimStatus, string][];
  protected readonly actionLabels = ACTION_LABELS;

  protected readonly status = signal<ClaimStatus | undefined>(undefined);
  // back to page 1 whenever the filter changes
  protected readonly page = linkedSignal({ source: this.status, computation: () => 1 });

  protected readonly claims = rxResource({
    params: () => ({ page: this.page(), limit: PAGE_SIZE, status: this.status() }),
    stream: ({ params }) => this.claimsApi.list(params),
  });

  protected readonly pageCount = computed(() =>
    this.claims.hasValue() ? Math.max(1, Math.ceil(this.claims.value().total / PAGE_SIZE)) : 1,
  );

  protected readonly updatingId = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);

  protected filterBy(value: string): void {
    this.actionError.set(null);
    this.status.set((value || undefined) as ClaimStatus | undefined);
  }

  protected async changeStatus(claim: Claim, status: NextStatus): Promise<void> {
    this.updatingId.set(claim.id);
    this.actionError.set(null);
    try {
      await firstValueFrom(this.claimsApi.changeStatus(claim.id, status));
    } catch (error) {
      this.actionError.set(apiErrorMessage(error));
    } finally {
      this.updatingId.set(null);
    }
    // even after an error, what's on screen may be out of date
    this.refresh();
  }

  private refresh(): void {
    // with a filter on, the claim we just moved may have been the last one on this page
    const lastOnPage = this.claims.hasValue() && this.claims.value().items.length === 1;
    if (this.status() && this.page() > 1 && lastOnPage) {
      this.page.update((page) => page - 1);
    } else {
      this.claims.reload();
    }
  }
}
