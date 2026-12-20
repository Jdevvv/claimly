import type { Contract } from './contract.schema.js';

type ContractPeriod = Pick<Contract, 'startDate' | 'endDate'>;

const toDay = (date: Date): string => date.toISOString().slice(0, 10);

// compare days, not timestamps, so the contract still covers its whole last day
export function isContractActiveOn({ startDate, endDate }: ContractPeriod, date: Date): boolean {
  const day = toDay(date);
  return toDay(startDate) <= day && (endDate === null || day <= toDay(endDate));
}
