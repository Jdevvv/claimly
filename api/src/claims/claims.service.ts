import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { todayInFrance } from '../common/day.js';
import { ContractsService } from '../contracts/contracts.service.js';
import { toClaimResponse, type ClaimResponse } from './claim.response.js';
import { assertCanDeclare, initialHistory } from './claim.rules.js';
import { ClaimsRepository } from './claims.repository.js';
import type { CreateClaimDto } from './create-claim.dto.js';

@Injectable()
export class ClaimsService {
  constructor(
    private readonly claimsRepository: ClaimsRepository,
    private readonly contractsService: ContractsService,
  ) {}

  async declare(customerId: string, dto: CreateClaimDto): Promise<ClaimResponse> {
    const contract = await this.contractsService.getForCustomer(dto.contractId, customerId);
    assertCanDeclare(contract, dto.incidentDate, todayInFrance());

    const now = new Date();
    const history = initialHistory(dto.estimatedAmount, customerId, now);

    const claim = await this.claimsRepository.create({
      contractId: contract._id,
      customerId: new Types.ObjectId(customerId),
      type: dto.type,
      incidentDate: new Date(dto.incidentDate),
      description: dto.description,
      estimatedAmount: dto.estimatedAmount,
      status: (history.at(-1) ?? history[0]).status,
      history,
      createdAt: now,
    });
    return toClaimResponse(claim);
  }
}
