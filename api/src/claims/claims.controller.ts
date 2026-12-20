import { Body, Controller, Post } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/auth.decorators.js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import type { ClaimResponse } from './claim.response.js';
import { ClaimsService } from './claims.service.js';
import { CreateClaimDto } from './create-claim.dto.js';

@Controller('claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post()
  @Roles('customer')
  declare(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateClaimDto,
  ): Promise<ClaimResponse> {
    return this.claimsService.declare(user.id, dto);
  }
}
