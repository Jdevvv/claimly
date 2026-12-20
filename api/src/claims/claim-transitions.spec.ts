import { describe, expect, it } from '@jest/globals';
import { allowedTransitions, assertCanTransition } from './claim-transitions.js';
import { InvalidStatusTransitionError } from './claim.errors.js';
import { CLAIM_STATUSES } from './claim.schema.js';

// written out again on purpose, reading the table from the code would test nothing
const ALLOWED = [
  'DECLARED -> IN_REVIEW',
  'IN_REVIEW -> ACCEPTED',
  'IN_REVIEW -> REJECTED',
  'ACCEPTED -> CLOSED',
  'REJECTED -> CLOSED',
];

const everyPair = CLAIM_STATUSES.flatMap((from) => CLAIM_STATUSES.map((to) => ({ from, to })));

describe('claim transitions', () => {
  it.each(everyPair)('$from -> $to', ({ from, to }) => {
    const attempt = () => assertCanTransition(from, to);

    if (ALLOWED.includes(`${from} -> ${to}`)) {
      expect(attempt).not.toThrow();
    } else {
      expect(attempt).toThrow(InvalidStatusTransitionError);
    }
  });

  it('offers nothing once a claim is closed', () => {
    expect(allowedTransitions('CLOSED')).toEqual([]);
  });
});
