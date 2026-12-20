import {
  BusinessRuleError,
  ConflictError,
  EntityNotFoundError,
} from '../common/business.errors.js';
import type { ClaimStatus } from './claim.schema.js';

export class ClaimNotFoundError extends EntityNotFoundError {
  readonly code = 'CLAIM_NOT_FOUND';

  constructor(claimId: string) {
    super(`Claim ${claimId} not found`);
  }
}

export class IncidentInFutureError extends BusinessRuleError {
  readonly code = 'INCIDENT_IN_FUTURE';

  constructor(incidentDay: string) {
    super(`Incident date ${incidentDay} is in the future`);
  }
}

export class ContractNotActiveError extends BusinessRuleError {
  readonly code = 'CONTRACT_NOT_ACTIVE';

  constructor(contractNumber: string, incidentDay: string) {
    super(`Contract ${contractNumber} was not active on ${incidentDay}`);
  }
}

export class InvalidStatusTransitionError extends BusinessRuleError {
  readonly code = 'INVALID_STATUS_TRANSITION';

  constructor(from: ClaimStatus, to: ClaimStatus) {
    super(`A claim cannot go from ${from} to ${to}`);
  }
}

export class ClaimStatusConflictError extends ConflictError {
  readonly code = 'CLAIM_STATUS_CONFLICT';

  constructor(claimId: string) {
    super(`Claim ${claimId} was updated by someone else, reload it and try again`);
  }
}
