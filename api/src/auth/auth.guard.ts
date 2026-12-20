import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { isObjectIdOrHexString } from 'mongoose';
import { UsersRepository } from '../users/users.repository.js';
import { IS_PUBLIC_KEY } from './auth.decorators.js';
import type { AuthenticatedRequest } from './authenticated-user.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usersRepository: UsersRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = request.header('x-user-id');

    // fake auth, anyone can send any id. In production this would verify a JWT instead
    const user = isObjectIdOrHexString(userId)
      ? await this.usersRepository.findById(userId as string)
      : null;
    if (!user) throw new UnauthorizedException('Missing or unknown x-user-id');

    request.user = { id: user._id.toString(), role: user.role };
    return true;
  }
}
