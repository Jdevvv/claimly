import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Types } from 'mongoose';
import type { ContractsService } from '../contracts/contracts.service.js';
import type { UsersRepository } from '../users/users.repository.js';
import {
  ClaimNotFoundError,
  ClaimStatusConflictError,
  InvalidStatusTransitionError,
} from './claim.errors.js';
import type { Claim } from './claim.schema.js';
import type { ClaimsRepository } from './claims.repository.js';
import { ClaimsService } from './claims.service.js';

const ALICE_ID = '650000000000000000000001';
const BRUNO_ID = '650000000000000000000002';
const MANAGER_ID = '650000000000000000000003';
const CLAIM_ID = '670000000000000000000001';

const CONTRACT_ID = new Types.ObjectId();

const claimInReview: Claim = {
  _id: new Types.ObjectId(CLAIM_ID),
  contractId: CONTRACT_ID,
  customerId: new Types.ObjectId(ALICE_ID),
  type: 'FIRE',
  incidentDate: new Date('2026-05-01'),
  description: 'Fire in the garage',
  estimatedAmount: 8000,
  status: 'IN_REVIEW',
  history: [],
  createdAt: new Date('2026-05-02'),
};

describe('ClaimsService', () => {
  const findById = jest.fn<ClaimsRepository['findById']>();
  const changeStatus = jest.fn<ClaimsRepository['changeStatus']>();
  const findContracts = jest.fn<ContractsService['findByIds']>();
  const findUsers = jest.fn<UsersRepository['findByIds']>();
  let service: ClaimsService;

  beforeEach(() => {
    jest.resetAllMocks();
    findById.mockResolvedValue(claimInReview);
    findContracts.mockResolvedValue([]);
    findUsers.mockResolvedValue([]);
    service = new ClaimsService(
      { findById, changeStatus } as unknown as ClaimsRepository,
      { findByIds: findContracts } as unknown as ContractsService,
      { findByIds: findUsers } as unknown as UsersRepository,
    );
  });

  describe('getOne', () => {
    it('lets the owner and any manager read a claim', async () => {
      const asOwner = service.getOne({ id: ALICE_ID, role: 'customer' }, CLAIM_ID);
      const asManager = service.getOne({ id: MANAGER_ID, role: 'manager' }, CLAIM_ID);

      await expect(asOwner).resolves.toMatchObject({ id: CLAIM_ID });
      await expect(asManager).resolves.toMatchObject({ id: CLAIM_ID });
    });

    it("hides other customers' claims", async () => {
      await expect(service.getOne({ id: BRUNO_ID, role: 'customer' }, CLAIM_ID)).rejects.toThrow(
        ClaimNotFoundError,
      );
    });
  });

  describe('changeStatus', () => {
    it('saves the new status with its author', async () => {
      changeStatus.mockResolvedValue({ ...claimInReview, status: 'ACCEPTED' });

      const result = await service.changeStatus(MANAGER_ID, CLAIM_ID, 'ACCEPTED');

      expect(result.status).toBe('ACCEPTED');
      expect(changeStatus).toHaveBeenCalledWith(CLAIM_ID, 'IN_REVIEW', {
        status: 'ACCEPTED',
        date: expect.any(Date),
        author: MANAGER_ID,
      });
    });

    it('writes nothing when the transition is not allowed', async () => {
      await expect(service.changeStatus(MANAGER_ID, CLAIM_ID, 'CLOSED')).rejects.toThrow(
        InvalidStatusTransitionError,
      );
      expect(changeStatus).not.toHaveBeenCalled();
    });

    it('reports a conflict when someone else changed the status first', async () => {
      changeStatus.mockResolvedValue(null);

      await expect(service.changeStatus(MANAGER_ID, CLAIM_ID, 'ACCEPTED')).rejects.toThrow(
        ClaimStatusConflictError,
      );
    });
  });
});
