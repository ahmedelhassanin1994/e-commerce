import { createHttpLogData } from './http-log-data.js';

describe('createHttpLogData', () => {
  it('includes request and response bodies with sensitive fields redacted', () => {
    expect(
      createHttpLogData(
        {
          id: 'request-123',
          method: 'POST',
          url: '/payments',
          body: {
            orderId: 'order-123',
            customer: {
              email: 'customer@example.com',
              accessToken: 'secret',
            },
          },
        },
        {
          statusCode: 409,
          locals: {
            pinoResponseBody: {
              statusCode: 409,
              message: 'Conflict',
              cardNumber: '4111111111111111',
            },
          },
        },
      ),
    ).toEqual({
      request: {
        requestId: 'request-123',
        method: 'POST',
        url: '/payments',
        body: {
          orderId: 'order-123',
          customer: {
            email: '[REDACTED]',
            accessToken: '[REDACTED]',
          },
        },
      },
      response: {
        statusCode: 409,
        body: {
          statusCode: 409,
          message: 'Conflict',
          cardNumber: '[REDACTED]',
        },
      },
    });
  });
});
