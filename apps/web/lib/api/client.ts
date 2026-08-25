type ApiRequestOptions = RequestInit & {
  retryOnUnauthorized?: boolean;
};

export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;

  constructor(status: number, message: string, payload: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';

function buildApiUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  return `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

async function parseResponse(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  return response.text();
}

async function refreshAuthSession(): Promise<boolean> {
  const response = await fetch(buildApiUrl('/auth/refresh'), {
    method: 'POST',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });

  return response.ok;
}

function shouldSetJsonContentType(body: BodyInit | null | undefined) {
  return Boolean(body) && !(body instanceof FormData);
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { retryOnUnauthorized = true, headers, ...requestOptions } = options;

  const response = await fetch(buildApiUrl(path), {
    ...requestOptions,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(shouldSetJsonContentType(requestOptions.body)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...headers,
    },
  });

  if (response.status === 401 && retryOnUnauthorized) {
    const refreshed = await refreshAuthSession();

    if (refreshed) {
      return apiRequest<T>(path, { ...options, retryOnUnauthorized: false });
    }
  }

  const payload = await parseResponse(response);

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'message' in payload &&
      typeof payload.message === 'string'
        ? payload.message
        : 'Falha ao executar a operacao.';

    throw new ApiError(response.status, message, payload);
  }

  return payload as T;
}
