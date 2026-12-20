import { isContractActiveOn } from '../contracts/contract.rules.js';
import type { Contract } from '../contracts/contract.schema.js';
import { ContractNotActiveError, IncidentInFutureError } from './claim.errors.js';
import { SYSTEM_AUTHOR, type StatusChange } from './claim.schema.js';

export const AUTO_REVIEW_THRESHOLD = 5000;

export function assertCanDeclare(
  contract: Pick<Contract, 'number' | 'startDate' | 'endDate'>,
  incidentDay: string,
  today: string,
): void {
  if (incidentDay > today) throw new IncidentInFutureError(incidentDay);
  if (!isContractActiveOn(contract, incidentDay)) {
    throw new ContractNotActiveError(contract.number, incidentDay);
  }
}

// big claims get both steps, so the history shows the review wasn't a manager's call
export function initialHistory(
  estimatedAmount: number,
  customerId: string,
  now: Date,
): [StatusChange, ...StatusChange[]] {
  const declared: StatusChange = { status: 'DECLARED', date: now, author: customerId };
  if (estimatedAmount <= AUTO_REVIEW_THRESHOLD) return [declared];
  return [declared, { status: 'IN_REVIEW', date: now, author: SYSTEM_AUTHOR }];
}
