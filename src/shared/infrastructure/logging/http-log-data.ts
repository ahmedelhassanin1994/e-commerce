interface RequestLogSource {
  id?: number | string | object;
  method?: string;
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ResponseLogSource {
  setHeader?: (name: string, value: string) => unknown;
  statusCode?: number;
  locals?: {
    pinoResponseBody?: unknown;
  };
}

const SENSITIVE_FIELD =
  /password|token|secret|authorization|cookie|email|phone|address|card|cvv|ssn/i;

function redactSensitiveFields(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveFields);
  }

  if (value === null || typeof value !== 'object') {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, fieldValue]) => [
      key,
      SENSITIVE_FIELD.test(key)
        ? '[REDACTED]'
        : redactSensitiveFields(fieldValue),
    ]),
  );
}

export function createHttpLogData(
  request: RequestLogSource,
  response: ResponseLogSource,
) {
  return {
    request: {
      requestId: request.id ?? request.headers?.['x-request-id'],
      method: request.method,
      url: request.url,
      body: redactSensitiveFields(request.body),
    },
    response: {
      statusCode: response.statusCode,
      body: redactSensitiveFields(response.locals?.pinoResponseBody),
    },
  };
}
