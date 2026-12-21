import { Injectable } from '@nestjs/common';
import type { Types } from 'mongoose';
import { toDay, todayInFrance } from '../common/day.js';
import { ContractNotFoundError } from './contract.errors.js';
import { isContractActiveOn } from './contract.rules.js';
import type { Contract, ContractType } from './contract.schema.js';
import { ContractsRepository } from './contracts.repository.js';

export interface ContractResponse {
  id: string;
  number: string;
  type: ContractType;
  startDate: string;
  endDate: string | null;
  active: boolean;
}

@Injectable()
export class ContractsService {
  constructor(private readonly contractsRepository: ContractsRepository) {}

  async findForCustomer(customerId: string): Promise<ContractResponse[]> {
    const contracts = await this.contractsRepository.findByCustomer(customerId);
    const today = todayInFrance();
    return contracts.map((contract) => toResponse(contract, today));
  }

  findByIds(ids: Types.ObjectId[]): Promise<Contract[]> {
    return this.contractsRepository.findByIds(ids);
  }

  // same error for a missing contract and someone else's, so ids can't be probed
  async getForCustomer(contractId: string, customerId: string): Promise<Contract> {
    const contract = await this.contractsRepository.findOneForCustomer(contractId, customerId);
    if (!contract) throw new ContractNotFoundError(contractId);
    return contract;
  }
}

function toResponse(contract: Contract, today: string): ContractResponse {
  return {
    id: contract._id.toString(),
    number: contract.number,
    type: contract.type,
    startDate: toDay(contract.startDate),
    endDate: contract.endDate && toDay(contract.endDate),
    active: isContractActiveOn(contract, today),
  };
}
