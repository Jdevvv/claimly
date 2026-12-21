import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { ClaimStatusBadge } from './claim-status-badge';
import { CLAIM_STATUS_LABELS, CLAIM_TYPE_LABELS, type Claim } from './claim.model';

@Component({
  selector: 'app-claim-card',
  imports: [ClaimStatusBadge, CurrencyPipe, DatePipe],
  templateUrl: './claim-card.html',
})
export class ClaimCard {
  readonly claim = input.required<Claim>();
  // customers don't need to see their own name
  readonly showCustomer = input(false);

  protected readonly typeLabels = CLAIM_TYPE_LABELS;
  protected readonly statusLabels = CLAIM_STATUS_LABELS;
}
