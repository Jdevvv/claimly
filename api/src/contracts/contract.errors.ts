import { EntityNotFoundError } from '../common/business.errors.js';

export class ContractNotFoundError extends EntityNotFoundError {
  readonly code = 'CONTRACT_NOT_FOUND';

  constructor(contractId: string) {
    super(`Contract ${contractId} not found`);
  }
}
