import { Component, inject, input, signal, type OnInit } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  type AbstractControl,
  type ValidationErrors,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CONTRACT_TYPE_LABELS } from '../contracts/contract.model';
import { ContractsApi } from '../contracts/contracts.api';
import { apiErrorMessage } from '../core/api-error';
import { todayInFrance } from '../core/day';
import { CLAIM_TYPE_LABELS, type ClaimType } from './claim.model';
import { ClaimsApi } from './claims.api';

function notInFuture({ value }: AbstractControl<string>): ValidationErrors | null {
  return value > todayInFrance() ? { future: true } : null;
}

@Component({
  selector: 'app-claim-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './claim-form-page.html',
})
export class ClaimFormPage implements OnInit {
  private readonly claimsApi = inject(ClaimsApi);
  private readonly contractsApi = inject(ContractsApi);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  // filled by the router from ?contractId=
  readonly contractId = input<string>();

  protected readonly today = todayInFrance();
  protected readonly contractTypeLabels = CONTRACT_TYPE_LABELS;
  protected readonly claimTypes = Object.entries(CLAIM_TYPE_LABELS) as [ClaimType, string][];
  protected readonly contracts = rxResource({ stream: () => this.contractsApi.list() });

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = this.formBuilder.group({
    contractId: ['', Validators.required],
    type: this.formBuilder.control<ClaimType | ''>('', Validators.required),
    incidentDate: ['', [Validators.required, notInFuture]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    estimatedAmount: this.formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
      Validators.pattern(/^-?\d+(\.\d{1,2})?$/),
    ]),
  });

  // inputs aren't set yet in the constructor
  ngOnInit(): void {
    this.form.patchValue({ contractId: this.contractId() ?? '' });
  }

  protected hasError(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    const { type, estimatedAmount, ...rest } = this.form.getRawValue();
    // the last two checks only narrow the types, `required` already covers them
    if (this.submitting() || this.form.invalid || type === '' || estimatedAmount === null) return;

    this.submitting.set(true);
    this.serverError.set(null);
    try {
      await firstValueFrom(this.claimsApi.declare({ ...rest, type, estimatedAmount }));
      await this.router.navigateByUrl('/claims');
    } catch (error) {
      this.serverError.set(apiErrorMessage(error));
    } finally {
      this.submitting.set(false);
    }
  }
}
