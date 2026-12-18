import { createRequestId } from './ogging.module.js';

describe('createRequestId', () => {
  it('reuses an incoming request ID', () => {
    const req = {
      headers: { 'x-request-id': '123e4567-e89b-42d3-a456-426614174000' },
    };
    const res = { setHeader: vi.fn().mockReturnThis() };

    const requestId = createRequestId(req, res);

    expect(requestId).toBe('123e4567-e89b-42d3-a456-426614174000');
    expect(req.headers['x-request-id']).toBe(requestId);
    expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', requestId);
  });

  it('generates a different UUID for each request', () => {
    const firstResponse = { setHeader: vi.fn().mockReturnThis() };
    const secondResponse = { setHeader: vi.fn().mockReturnThis() };
    const firstReq: { headers: Record<string, string> } = { headers: {} };
    const secondReq: { headers: Record<string, string> } = { headers: {} };

    const firstId = createRequestId(firstReq, firstResponse);
    const secondId = createRequestId(secondReq, secondResponse);

    expect(secondId).not.toBe(firstId);
    expect(firstReq.headers['x-request-id']).toBe(firstId);
    expect(secondReq.headers['x-request-id']).toBe(secondId);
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
