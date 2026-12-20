import { Catch, HttpStatus, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { BusinessError, EntityNotFoundError } from './business.errors.js';

@Catch(BusinessError)
export class BusinessErrorFilter implements ExceptionFilter<BusinessError> {
  catch(error: BusinessError, host: ArgumentsHost): void {
    const statusCode =
      error instanceof EntityNotFoundError ? HttpStatus.NOT_FOUND : HttpStatus.UNPROCESSABLE_ENTITY;

    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, code: error.code, message: error.message });
  }
}
