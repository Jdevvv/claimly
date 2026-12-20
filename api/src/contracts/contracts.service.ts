import { Injectable } from '@nestjs/common';
import { isContractActiveOn } from './contract.rules.js';
import type { Contract, ContractType } from './contract.schema.js';
import { ContractsRepository } from './contracts.repository.js';

export interface ContractResponse {
  id: string;
  number: string;
  type: ContractType;
  startDate: Date;
  endDate: Date | null;
  active: boolean;
}

@Injectable()
export class ContractsService {
  constructor(private readonly contractsRepository: ContractsRepository) {}

  async findForCustomer(customerId: string): Promise<ContractResponse[]> {
    const contracts = await this.contractsRepository.findByCustomer(customerId);
    const today = new Date();
    return contracts.map((contract) => toResponse(contract, today));
  }
}

function toResponse(contract: Contract, today: Date): ContractResponse {
  return {
    id: contract._id.toString(),
    number: contract.number,
    type: contract.type,
    startDate: contract.startDate,
    endDate: contract.endDate,
    active: isContractActiveOn(contract, today),
  };
}
