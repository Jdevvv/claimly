import { IsIn } from 'class-validator';
import { CLAIM_STATUSES, type ClaimStatus } from './claim.schema.js';

export class UpdateClaimStatusDto {
  @IsIn(CLAIM_STATUSES)
  status: ClaimStatus;
}
