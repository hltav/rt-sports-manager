import {
  buildCorsOptions,
  CORS_ALLOWED_ORIGINS_ENV,
  DEVELOPMENT_CORS_ORIGINS,
  isCorsOriginAllowed,
  parseCorsAllowedOrigins,
  PRODUCTION_CORS_ORIGINS,
  resolveCorsAllowedOrigins,
} from './cors.config';

describe('CORS config', () => {
  it.each([
    'http://localhost:3001',
    'https://localhost:3001',
    'http://localhost:3002',
    'https://localhost:3002',
  ])('allows development origin %s by default outside production', (origin) => {
    const allowedOrigins = resolveCorsAllowedOrigins({
      environment: 'development',
    });

    expect(isCorsOriginAllowed(origin, allowedOrigins)).toBe(true);
  });

  it.each(PRODUCTION_CORS_ORIGINS)(
    'allows production origin %s by production default',
    (origin) => {
      const allowedOrigins = resolveCorsAllowedOrigins({
        environment: 'production',
      });

      expect(isCorsOriginAllowed(origin, allowedOrigins)).toBe(true);
    },
  );

  it('does not include development localhost origins in production defaults', () => {
    const allowedOrigins = resolveCorsAllowedOrigins({
      environment: 'production',
    });

    expect(allowedOrigins).not.toEqual(
      expect.arrayContaining([...DEVELOPMENT_CORS_ORIGINS]),
    );
  });

  it.each([
    'https://unknown.example',
    'https://rtsportsmanager.com.evil.example',
    'https://evil-rtsportsmanager.com',
    'https://app.rtsportsmanager.com.evil.example',
  ])('rejects unknown or lookalike origin %s', (origin) => {
    const allowedOrigins = resolveCorsAllowedOrigins({
      environment: 'production',
    });

    expect(isCorsOriginAllowed(origin, allowedOrigins)).toBe(false);
  });

  it('allows requests without Origin explicitly', () => {
    const allowedOrigins = resolveCorsAllowedOrigins({
      environment: 'production',
    });

    expect(isCorsOriginAllowed(undefined, allowedOrigins)).toBe(true);
  });

  it('normalizes whitespace and removes empty entries from configured origins', () => {
    expect(
      parseCorsAllowedOrigins(
        ' https://app.rtsportsmanager.com, ,http://localhost:3001 ,, https://admin.rtsportsmanager.com ',
      ),
    ).toEqual([
      'https://app.rtsportsmanager.com',
      'http://localhost:3001',
      'https://admin.rtsportsmanager.com',
    ]);
  });

  it('deduplicates configured origins', () => {
    expect(
      parseCorsAllowedOrigins(
        'https://app.rtsportsmanager.com,https://app.rtsportsmanager.com',
      ),
    ).toEqual(['https://app.rtsportsmanager.com']);
  });

  it.each([
    ['wildcard', '*'],
    ['invalid URL', 'not-a-url'],
    ['unsupported protocol', 'file:///tmp/data.json'],
    ['URL with path', 'https://app.rtsportsmanager.com/login'],
    ['URL with query', 'https://app.rtsportsmanager.com?next=/login'],
    ['only empty entries', ' , ,, '],
  ])('rejects invalid configuration: %s', (_caseName, configuredOrigins) => {
    expect(() => parseCorsAllowedOrigins(configuredOrigins)).toThrow(
      CORS_ALLOWED_ORIGINS_ENV,
    );
  });

  it('uses configured origins instead of environment defaults when provided', () => {
    const allowedOrigins = resolveCorsAllowedOrigins({
      environment: 'development',
      configuredOrigins: 'https://configured.example',
    });

    expect(allowedOrigins).toEqual(['https://configured.example']);
    expect(isCorsOriginAllowed('http://localhost:3001', allowedOrigins)).toBe(
      false,
    );
  });

  it('builds credentialed options without wildcard origins', () => {
    const options = buildCorsOptions({
      environment: 'production',
      configuredOrigins: 'https://app.rtsportsmanager.com',
    });

    expect(options.credentials).toBe(true);
    expect(options.origin).not.toBe('*');
  });

  it('logs only origin and environment when an origin is rejected', () => {
    const logger = { warn: jest.fn() };
    const options = buildCorsOptions({
      environment: 'production',
      configuredOrigins: 'https://app.rtsportsmanager.com',
      logger,
    });
    const callback = jest.fn();

    expect(typeof options.origin).toBe('function');
    if (typeof options.origin !== 'function') {
      throw new Error('Expected CORS origin option to be a function');
    }

    const originResolver = options.origin as (
      origin: string | undefined,
      cb: jest.Mock,
    ) => void;

    originResolver('https://evil-rtsportsmanager.com', callback);

    expect(callback).toHaveBeenCalledWith(expect.any(Error), false);
    expect(logger.warn).toHaveBeenCalledWith(
      'event=cors_origin_rejected origin=https://evil-rtsportsmanager.com environment=production',
      'CORS',
    );
    const [message] = logger.warn.mock.calls[0] as [string, string];
    expect(message).not.toContain('Cookie');
    expect(message).not.toContain('Authorization');
  });
});
