import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { IsObjectIdPipe } from '@nestjs/mongoose';
import { CurrentUser, Roles } from '../auth/auth.decorators.js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import type { ClaimPageResponse, ClaimResponse } from './claim.response.js';
import { ClaimsService } from './claims.service.js';
import { CreateClaimDto } from './create-claim.dto.js';
import { ListClaimsQuery } from './list-claims.query.js';
import { UpdateClaimStatusDto } from './update-claim-status.dto.js';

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

  // customers get their own claims, managers get all of them
  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListClaimsQuery,
  ): Promise<ClaimPageResponse> {
    return this.claimsService.list(user, query);
  }

  @Get(':id')
  getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', IsObjectIdPipe) id: string,
  ): Promise<ClaimResponse> {
    return this.claimsService.getOne(user, id);
  }

  @Patch(':id/status')
  @Roles('manager')
  changeStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', IsObjectIdPipe) id: string,
    @Body() dto: UpdateClaimStatusDto,
  ): Promise<ClaimResponse> {
    return this.claimsService.changeStatus(user.id, id, dto.status);
  }
}
