import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { CLAIM_STATUSES, type ClaimStatus } from './claim.schema.js';

export class ListClaimsQuery {
  @IsOptional()
  @IsIn(CLAIM_STATUSES)
  status?: ClaimStatus;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  // capped so nobody can pull the whole collection in one call
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}
