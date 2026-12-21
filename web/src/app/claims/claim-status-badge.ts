import { Component, computed, input } from '@angular/core';
import { CLAIM_STATUS_LABELS, type ClaimStatus } from './claim.model';

@Component({
  selector: 'app-claim-status-badge',
  template: `
    <span
      class="badge"
      [class.badge-info]="status() === 'IN_REVIEW'"
      [class.badge-success]="status() === 'ACCEPTED'"
      [class.badge-danger]="status() === 'REJECTED'"
    >
      {{ label() }}
    </span>
  `,
})
export class ClaimStatusBadge {
  readonly status = input.required<ClaimStatus>();

  protected readonly label = computed(() => CLAIM_STATUS_LABELS[this.status()]);
}
