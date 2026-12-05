import { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { HttpResponseBodyInterceptor } from './http-response-body.interceptor.js';

describe('HttpResponseBodyInterceptor', () => {
  it('stores the returned body for the HTTP access log', async () => {
    const body = { statusCode: 200, result: 'ok' };
    const response = { locals: {} as Record<string, unknown> };
    const context = {
      switchToHttp: () => ({ getResponse: () => response }),
    } as unknown as ExecutionContext;
    const next: CallHandler = { handle: () => of(body) };

    await lastValueFrom(
      new HttpResponseBodyInterceptor().intercept(context, next),
    );

    expect(response.locals.pinoResponseBody).toBe(body);
  });
});
