import { Controller, Get } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/auth.decorators.js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { ContractsService, type ContractResponse } from './contracts.service.js';

@Controller('contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Get()
  @Roles('customer')
  findMine(@CurrentUser() user: AuthenticatedUser): Promise<ContractResponse[]> {
    return this.contractsService.findForCustomer(user.id);
  }
}
