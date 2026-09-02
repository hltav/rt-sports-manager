import { fastifyCookie } from '@fastify/cookie';
import Fastify, { FastifyInstance } from 'fastify';
import { AuthCookieService } from '../../services/authCookies.service';

describe('AuthCookieService - integration', () => {
  let app: FastifyInstance;
  let service: AuthCookieService;

  const originalEnv = process.env;

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.COOKIE_DOMAIN = 'example.com';
    process.env.NODE_ENV = 'production';

    app = Fastify();
    await app.register(fastifyCookie);

    service = new AuthCookieService();

    app.get('/auth/set-cookies', async (_request, reply) => {
      service.setAuthCookies(reply, {
        accessToken: 'access-token-value',
        refreshToken: 'refresh-token-value',
      });

      return { ok: true };
    });

    app.get('/auth/clear-cookies', async (_request, reply) => {
      service.clearAuthCookies(reply);

      return { ok: true };
    });

    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should set auth cookies in response headers', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/auth/set-cookies',
    });

    expect(response.statusCode).toBe(200);

    const setCookieHeader = response.headers['set-cookie'];

    expect(setCookieHeader).toBeDefined();
    expect(Array.isArray(setCookieHeader)).toBe(true);

    const cookies = setCookieHeader as string[];

    expect(cookies).toHaveLength(2);

    expect(cookies[0]).toContain('access_token=access-token-value');
    expect(cookies[0]).toContain('HttpOnly');
    expect(cookies[0]).toContain('Secure');
    expect(cookies[0]).toContain('SameSite=Lax');
    expect(cookies[0]).toContain('Domain=example.com');
    expect(cookies[0]).toContain('Max-Age=900');

    expect(cookies[1]).toContain('refresh_token=refresh-token-value');
    expect(cookies[1]).toContain('HttpOnly');
    expect(cookies[1]).toContain('Secure');
    expect(cookies[1]).toContain('SameSite=Lax');
    expect(cookies[1]).toContain('Domain=example.com');
    expect(cookies[1]).toContain('Max-Age=604800');
  });

  it('should clear auth cookies in response headers', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/auth/clear-cookies',
    });

    expect(response.statusCode).toBe(200);

    const setCookieHeader = response.headers['set-cookie'];

    expect(setCookieHeader).toBeDefined();
    expect(Array.isArray(setCookieHeader)).toBe(true);

    const cookies = setCookieHeader as string[];

    expect(cookies).toHaveLength(2);

    expect(cookies[0]).toContain('access_token=');
    expect(cookies[0]).toContain('HttpOnly');
    expect(cookies[0]).toContain('Secure');
    expect(cookies[0]).toContain('SameSite=Lax');
    expect(cookies[0]).toContain('Domain=example.com');
    expect(cookies[0]).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');

    expect(cookies[1]).toContain('refresh_token=');
    expect(cookies[1]).toContain('HttpOnly');
    expect(cookies[1]).toContain('Secure');
    expect(cookies[1]).toContain('SameSite=Lax');
    expect(cookies[1]).toContain('Domain=example.com');
    expect(cookies[1]).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');
  });

  it('should use HTTP-compatible attributes when NODE_ENV is not production', async () => {
    await app.close();

    process.env.NODE_ENV = 'development';

    app = Fastify();
    await app.register(fastifyCookie);

    service = new AuthCookieService();

    app.get('/auth/set-cookies', async (_request, reply) => {
      service.setAuthCookies(reply, {
        accessToken: 'access-token-value',
        refreshToken: 'refresh-token-value',
      });

      return { ok: true };
    });

    await app.ready();

    const response = await app.inject({
      method: 'GET',
      url: '/auth/set-cookies',
    });

    expect(response.statusCode).toBe(200);

    const setCookieHeader = response.headers['set-cookie'];

    expect(setCookieHeader).toBeDefined();
    expect(Array.isArray(setCookieHeader)).toBe(true);

    const cookies = setCookieHeader as string[];

    expect(cookies).toHaveLength(2);
    expect(cookies[0]).not.toContain('Domain=');
    expect(cookies[1]).not.toContain('Domain=');
    expect(cookies[0]).not.toContain('Secure');
    expect(cookies[1]).not.toContain('Secure');
    expect(cookies[0]).toContain('SameSite=Lax');
    expect(cookies[1]).toContain('SameSite=Lax');
  });
});
