import { BusinessRuleError } from '../common/business.errors.js';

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
