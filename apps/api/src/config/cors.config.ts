import type { FastifyCorsOptions } from '@fastify/cors';

export const CORS_ALLOWED_ORIGINS_ENV = 'CORS_ALLOWED_ORIGINS';

export const DEVELOPMENT_CORS_ORIGINS = [
  'http://localhost:3001',
  'https://localhost:3001',
  'http://localhost:3002',
  'https://localhost:3002',
] as const;

export const PRODUCTION_CORS_ORIGINS = [
  'https://app.rtsportsmanager.com',
  'https://admin.rtsportsmanager.com',
  'https://rtsportsmanager.com',
  'https://www.rtsportsmanager.com',
] as const;

type CorsOriginCallback = (error: Error | null, origin: boolean) => void;

type CorsLogger = {
  warn(message: string, context?: string): void;
};

type BuildCorsOptionsInput = {
  environment?: string;
  configuredOrigins?: string;
  logger?: CorsLogger;
};

export function getDefaultCorsAllowedOrigins(environment?: string): string[] {
  if (environment === 'production') {
    return [...PRODUCTION_CORS_ORIGINS];
  }

  return [...DEVELOPMENT_CORS_ORIGINS, ...PRODUCTION_CORS_ORIGINS];
}

export function parseCorsAllowedOrigins(configuredOrigins: string): string[] {
  const origins = configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.length === 0) {
    throw new Error(
      `${CORS_ALLOWED_ORIGINS_ENV} must include at least one origin`,
    );
  }

  const uniqueOrigins = new Set<string>();

  for (const origin of origins) {
    uniqueOrigins.add(validateCorsOrigin(origin));
  }

  return [...uniqueOrigins];
}

export function resolveCorsAllowedOrigins({
  environment,
  configuredOrigins,
}: Pick<BuildCorsOptionsInput, 'environment' | 'configuredOrigins'>): string[] {
  if (configuredOrigins !== undefined) {
    return parseCorsAllowedOrigins(configuredOrigins);
  }

  return getDefaultCorsAllowedOrigins(environment);
}

export function isCorsOriginAllowed(
  origin: string | undefined,
  allowedOrigins: readonly string[],
): boolean {
  if (origin === undefined) {
    return true;
  }

  return allowedOrigins.includes(origin);
}

export function buildCorsOptions({
  environment = process.env.NODE_ENV,
  configuredOrigins = process.env[CORS_ALLOWED_ORIGINS_ENV],
  logger,
}: BuildCorsOptionsInput = {}): FastifyCorsOptions {
  const allowedOrigins = resolveCorsAllowedOrigins({
    environment,
    configuredOrigins,
  });

  return {
    origin: (origin: string | undefined, cb: CorsOriginCallback) => {
      if (isCorsOriginAllowed(origin, allowedOrigins)) {
        cb(null, true);
        return;
      }

      logger?.warn(
        `event=cors_origin_rejected origin=${origin} environment=${environment ?? 'unknown'}`,
        'CORS',
      );
      cb(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
    preflightContinue: false,
  };
}

function validateCorsOrigin(origin: string): string {
  if (origin === '*') {
    throw new Error(
      `${CORS_ALLOWED_ORIGINS_ENV} must not include wildcard origins`,
    );
  }

  let url: URL;

  try {
    url = new URL(origin);
  } catch {
    throw new Error(`${CORS_ALLOWED_ORIGINS_ENV} includes an invalid origin`);
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(
      `${CORS_ALLOWED_ORIGINS_ENV} supports only http and https origins`,
    );
  }

  if (origin !== url.origin) {
    throw new Error(
      `${CORS_ALLOWED_ORIGINS_ENV} entries must be origins without paths`,
    );
  }

  return origin;
}
