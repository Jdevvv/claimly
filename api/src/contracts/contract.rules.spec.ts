import { describe, expect, it } from '@jest/globals';
import { isContractActiveOn } from './contract.rules.js';

describe('isContractActiveOn', () => {
  const ended = { startDate: new Date('2023-03-01'), endDate: new Date('2025-02-28') };
  const running = { startDate: new Date('2024-01-01'), endDate: null };

  it.each([
    ['the day before it starts', '2023-02-28', false],
    ['its first day', '2023-03-01', true],
    ['its last day', '2025-02-28', true],
    ['the day after it ends', '2025-03-01', false],
  ])('on %s (%s) returns %s', (_label, day, expected) => {
    expect(isContractActiveOn(ended, day)).toBe(expected);
  });

  it('has no end when endDate is null', () => {
    expect(isContractActiveOn(running, '2099-01-01')).toBe(true);
    expect(isContractActiveOn(running, '2023-12-31')).toBe(false);
  });
});
