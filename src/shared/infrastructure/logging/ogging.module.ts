import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHttpLogData } from './http-log-data.js';
import { HttpResponseBodyInterceptor } from './http-response-body.interceptor.js';

export function createRequestId(
  req: Pick<IncomingMessage, 'headers'> & {
    id?: string | number | object;
  },
  res: Pick<ServerResponse, 'setHeader'>,
): string {
  const headerId = req.headers['x-request-id'];
  const existingHeaderId = Array.isArray(headerId) ? headerId[0] : headerId;
  const existingId =
    typeof req.id === 'string' && req.id.trim()
      ? req.id
      : typeof existingHeaderId === 'string' && existingHeaderId.trim()
        ? existingHeaderId
        : undefined;

  if (existingId) {
    req.headers['x-request-id'] = existingId;
    res.setHeader('X-Request-Id', existingId);
    return existingId;
  }

  const requestId = randomUUID();
  req.headers['x-request-id'] = requestId;
  res.setHeader('X-Request-Id', requestId);
  return requestId;
}

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        genReqId: createRequestId,
        customSuccessObject: (req, res, val) => ({
          ...val,
          ...createHttpLogData(req, res),
        }),
        customErrorObject: (req, res, _error, val) => ({
          ...val,
          ...createHttpLogData(req, res),
        }),

        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:standard',
                },
              }
            : undefined,

        redact: [
          'req.headers.authorization',
          'req.headers.cookie',
          'password',
          'token',
          'accessToken',
          'refreshToken',
        ],
      },
    }),
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpResponseBodyInterceptor,
    },
  ],
})
export class LoggingModule {}
