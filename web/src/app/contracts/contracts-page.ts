import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { UserSession } from '../core/user-session';
import { CONTRACT_TYPE_LABELS } from './contract.model';
import { ContractsApi } from './contracts.api';

@Component({
  selector: 'app-contracts-page',
  imports: [DatePipe, RouterLink],
  templateUrl: './contracts-page.html',
})
export class ContractsPage {
  private readonly session = inject(UserSession);
  private readonly api = inject(ContractsApi);

  protected readonly typeLabels = CONTRACT_TYPE_LABELS;

  // reloads whenever the selected user changes
  protected readonly contracts = rxResource({
    params: () => this.session.user().id,
    stream: () => this.api.list(),
  });
}
