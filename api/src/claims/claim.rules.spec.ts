import { describe, expect, it } from '@jest/globals';
import { ContractNotActiveError, IncidentInFutureError } from './claim.errors.js';
import { assertCanDeclare, initialHistory } from './claim.rules.js';

describe('assertCanDeclare', () => {
  const today = '2026-06-15';
  const contract = {
    number: 'AUTO-0001',
    startDate: new Date('2026-01-01'),
    endDate: new Date('2026-05-31'),
  };

  it('accepts an incident from when the contract was active, even if it has ended since', () => {
    expect(() => assertCanDeclare(contract, '2026-05-31', today)).not.toThrow();
  });

  it('accepts an incident that happened today', () => {
    expect(() => assertCanDeclare({ ...contract, endDate: null }, today, today)).not.toThrow();
  });

  it('rejects an incident in the future', () => {
    expect(() => assertCanDeclare({ ...contract, endDate: null }, '2026-06-16', today)).toThrow(
      IncidentInFutureError,
    );
  });

  it('rejects an incident outside the contract period', () => {
    expect(() => assertCanDeclare(contract, '2026-06-01', today)).toThrow(ContractNotActiveError);
  });
});

describe('initialHistory', () => {
  const now = new Date('2026-06-15T10:00:00Z');

  it.each([100, 5000])('only declares a claim of %d euros', (amount) => {
    expect(initialHistory(amount, 'alice', now)).toEqual([
      { status: 'DECLARED', date: now, author: 'alice' },
    ]);
  });

  it.each([5000.01, 20000])('sends a claim of %d euros to review', (amount) => {
    expect(initialHistory(amount, 'alice', now)).toEqual([
      { status: 'DECLARED', date: now, author: 'alice' },
      { status: 'IN_REVIEW', date: now, author: 'system' },
    ]);
  });
});
