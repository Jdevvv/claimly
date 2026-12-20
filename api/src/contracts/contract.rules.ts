import { toDay } from '../common/day.js';
import type { Contract } from './contract.schema.js';

type ContractPeriod = Pick<Contract, 'startDate' | 'endDate'>;

// compare days, not timestamps, so the contract still covers its whole last day
export function isContractActiveOn({ startDate, endDate }: ContractPeriod, day: string): boolean {
  return toDay(startDate) <= day && (endDate === null || day <= toDay(endDate));
}
