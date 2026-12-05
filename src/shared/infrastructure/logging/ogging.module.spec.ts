import { createRequestId } from './ogging.module.js';

describe('createRequestId', () => {
  it('generates a UUID and returns it in the response header', () => {
    const req = {
      headers: { 'x-request-id': '123e4567-e89b-42d3-a456-426614174000' },
    };
    const res = { setHeader: vi.fn().mockReturnThis() };
    const incomingId = req.headers['x-request-id'];

    const requestId = createRequestId(req, res);

    expect(requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(requestId).not.toBe(incomingId);
    expect(req.headers['x-request-id']).toBe(requestId);
    expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', requestId);
  });

  it('generates a different UUID for each request', () => {
    const firstResponse = { setHeader: vi.fn().mockReturnThis() };
    const secondResponse = { setHeader: vi.fn().mockReturnThis() };
    const req = { headers: { 'x-request-id': 'client-value' } };

    const firstId = createRequestId(req, firstResponse);
    const secondId = createRequestId(req, secondResponse);

    expect(secondId).not.toBe(firstId);
    expect(req.headers['x-request-id']).toBe(secondId);
    expect(firstResponse.setHeader).toHaveBeenCalledWith(
      'X-Request-Id',
      firstId,
    );
    expect(secondResponse.setHeader).toHaveBeenCalledWith(
      'X-Request-Id',
      secondId,
    );
  });
});
