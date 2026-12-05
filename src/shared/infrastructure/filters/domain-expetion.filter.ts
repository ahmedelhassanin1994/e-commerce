import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { DomainException } from '../../domain/excptions/domain.excption.js';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const body = {
      statusCode: HttpStatus.BAD_REQUEST,
      message: exception.message,
    };

    response.locals.pinoResponseBody = body;
    response.status(HttpStatus.BAD_REQUEST).json(body);
  }
}
