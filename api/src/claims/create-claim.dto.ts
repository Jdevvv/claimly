import { Transform } from 'class-transformer';
import {
  IsIn,
  IsISO8601,
  IsMongoId,
  IsNumber,
  IsPositive,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { CLAIM_TYPES, type ClaimType } from './claim.schema.js';

export class CreateClaimDto {
  @IsMongoId()
  contractId: string;

  @IsIn(CLAIM_TYPES)
  type: ClaimType;

  // Matches forces a plain day, IsISO8601 rejects days that don't exist like 2025-02-30
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'incidentDate must use the YYYY-MM-DD format' })
  @IsISO8601({ strict: true })
  incidentDate: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(10, 2000)
  description: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  estimatedAmount: number;
}
