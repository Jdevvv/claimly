import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { todayInFrance } from '../common/day.js';
import { ContractsService } from '../contracts/contracts.service.js';
import { UsersRepository } from '../users/users.repository.js';
import { assertCanTransition } from './claim-transitions.js';
import { ClaimNotFoundError, ClaimStatusConflictError } from './claim.errors.js';
import { toClaimResponse, type ClaimPageResponse, type ClaimResponse } from './claim.response.js';
import { assertCanDeclare, initialHistory } from './claim.rules.js';
import type { Claim, ClaimStatus } from './claim.schema.js';
import { ClaimsRepository } from './claims.repository.js';
import type { CreateClaimDto } from './create-claim.dto.js';
import type { ListClaimsQuery } from './list-claims.query.js';

@Injectable()
export class ClaimsService {
  constructor(
    private readonly claimsRepository: ClaimsRepository,
    private readonly contractsService: ContractsService,
    private readonly usersRepository: UsersRepository,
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
    return this.toResponse(claim);
  }

  async list(
    user: AuthenticatedUser,
    { status, page, limit }: ListClaimsQuery,
  ): Promise<ClaimPageResponse> {
    const customerId = user.role === 'manager' ? undefined : user.id;
    const { claims, total } = await this.claimsRepository.findPage(
      { customerId, status },
      page,
      limit,
    );
    return { items: await this.toResponses(claims), total, page, limit };
  }

  async getOne(user: AuthenticatedUser, claimId: string): Promise<ClaimResponse> {
    const claim = await this.claimsRepository.findById(claimId);
    const canRead = user.role === 'manager' || claim?.customerId.toString() === user.id;
    if (!claim || !canRead) throw new ClaimNotFoundError(claimId);
    return this.toResponse(claim);
  }

  async changeStatus(
    managerId: string,
    claimId: string,
    status: ClaimStatus,
  ): Promise<ClaimResponse> {
    const claim = await this.claimsRepository.findById(claimId);
    if (!claim) throw new ClaimNotFoundError(claimId);
    assertCanTransition(claim.status, status);

    const updated = await this.claimsRepository.changeStatus(claimId, claim.status, {
      status,
      date: new Date(),
      author: managerId,
    });
    if (!updated) throw new ClaimStatusConflictError(claimId);
    return this.toResponse(updated);
  }

  private async toResponse(claim: Claim): Promise<ClaimResponse> {
    const [response] = (await this.toResponses([claim])) as [ClaimResponse];
    return response;
  }

  // one query per collection for the whole page, not one per claim
  private async toResponses(claims: Claim[]): Promise<ClaimResponse[]> {
    const [contracts, customers] = await Promise.all([
      this.contractsService.findByIds(claims.map((claim) => claim.contractId)),
      this.usersRepository.findByIds(claims.map((claim) => claim.customerId)),
    ]);
    const numbers = new Map(contracts.map(({ _id, number }) => [_id.toString(), number]));
    const names = new Map(customers.map(({ _id, name }) => [_id.toString(), name]));

    return claims.map((claim) =>
      toClaimResponse(claim, {
        contractNumber: numbers.get(claim.contractId.toString()) ?? null,
        customerName: names.get(claim.customerId.toString()) ?? null,
      }),
    );
  }
}
