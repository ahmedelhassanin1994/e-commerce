import { ArgumentsHost, HttpStatus } from '@nestjs/common';
import {
  ApplicationException,
  ApplicationExceptionType,
} from '../../domain/excptions/application.excptions.js';
import { ApplicationExceptionFilter } from './application-expetion.filters.js';

describe('ApplicationExceptionFilter', () => {
  it('stores the response body for the access log and returns it', () => {
    const body = {
      statusCode: HttpStatus.CONFLICT,
      message: 'Order has already been paid',
    };
    const response = {
      locals: {} as Record<string, unknown>,
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
      }),
    } as unknown as ArgumentsHost;
    const exception = new ApplicationException(
      body.message,
      ApplicationExceptionType.CONFLICT_ERROR,
    );

    new ApplicationExceptionFilter().catch(exception, host);

    expect(response.locals.pinoResponseBody).toEqual(body);
    expect(response.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(response.json).toHaveBeenCalledWith(body);
  });
});
