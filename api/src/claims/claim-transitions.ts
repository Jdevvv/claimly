import { InvalidStatusTransitionError } from './claim.errors.js';
import type { ClaimStatus } from './claim.schema.js';

// Record makes TypeScript complain if we add a status and forget it here
const TRANSITIONS: Record<ClaimStatus, readonly ClaimStatus[]> = {
  DECLARED: ['IN_REVIEW'],
  IN_REVIEW: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: ['CLOSED'],
  REJECTED: ['CLOSED'],
  CLOSED: [],
};

export function allowedTransitions(from: ClaimStatus): readonly ClaimStatus[] {
  return TRANSITIONS[from];
}

export function assertCanTransition(from: ClaimStatus, to: ClaimStatus): void {
  if (!TRANSITIONS[from].includes(to)) throw new InvalidStatusTransitionError(from, to);
}
