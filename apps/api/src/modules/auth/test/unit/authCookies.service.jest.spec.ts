import { FastifyReply } from 'fastify';
import {
  AuthCookieService,
  type AuthTokens,
} from '../../services/authCookies.service';

type SetCookieArgs = Parameters<FastifyReply['setCookie']>;
type ClearCookieArgs = Parameters<FastifyReply['clearCookie']>;
type CookieOptions = Record<string, unknown>;

describe('AuthCookieService', () => {
  let service: AuthCookieService;
  let replyMock: FastifyReply;

  let setCookieCalls: SetCookieArgs[];
  let clearCookieCalls: ClearCookieArgs[];

  const originalEnv = process.env;

  const tokens: AuthTokens = {
    accessToken: 'access-token-value',
    refreshToken: 'refresh-token-value',
  };

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.COOKIE_DOMAIN = 'example.com';
    process.env.NODE_ENV = 'production';
    delete process.env.COOKIE_SECURE;

    setCookieCalls = [];
    clearCookieCalls = [];

    const replyPartial: Partial<FastifyReply> = {
      setCookie: (...args: SetCookieArgs) => {
        setCookieCalls.push(args);
        return replyMock;
      },
      clearCookie: (...args: ClearCookieArgs) => {
        clearCookieCalls.push(args);
        return replyMock;
      },
    };

    replyMock = replyPartial as FastifyReply;
    service = new AuthCookieService();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('setAuthCookies', () => {
    it('should set access and refresh cookies with production options', () => {
      service.setAuthCookies(replyMock, tokens);

      expect(setCookieCalls).toHaveLength(2);

      expect(setCookieCalls[0]).toEqual([
        'access_token',
        'access-token-value',
        expect.objectContaining({
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          domain: 'example.com',
          maxAge: 15 * 60,
        }),
      ]);

      expect(setCookieCalls[1]).toEqual([
        'refresh_token',
        'refresh-token-value',
        expect.objectContaining({
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          domain: 'example.com',
          maxAge: 7 * 24 * 60 * 60,
        }),
      ]);
    });

    it('should use HTTP-compatible options in test', () => {
      process.env.NODE_ENV = 'test';
      process.env.COOKIE_SECURE = 'true';
      service = new AuthCookieService();

      service.setAuthCookies(replyMock, tokens);

      expect(setCookieCalls).toHaveLength(2);

      expect(setCookieCalls[0]?.[2]).toEqual(
        expect.objectContaining({ secure: false, sameSite: 'lax' }),
      );
      expect(setCookieCalls[1]?.[2]).toEqual(
        expect.objectContaining({ secure: false, sameSite: 'lax' }),
      );
    });

    it('should use HTTP-compatible options in development by default', () => {
      process.env.NODE_ENV = 'development';
      service = new AuthCookieService();

      service.setAuthCookies(replyMock, tokens);

      expect(setCookieCalls).toHaveLength(2);

      const firstOptions = setCookieCalls[0]?.[2];
      const secondOptions = setCookieCalls[1]?.[2];

      expect(firstOptions).toBeDefined();
      expect(secondOptions).toBeDefined();

      expect(firstOptions).not.toHaveProperty('domain');
      expect(secondOptions).not.toHaveProperty('domain');
      expect(firstOptions).toEqual(
        expect.objectContaining({ secure: false, sameSite: 'lax' }),
      );
      expect(secondOptions).toEqual(
        expect.objectContaining({ secure: false, sameSite: 'lax' }),
      );
    });

    it('should use secure cookies in development when COOKIE_SECURE is true', () => {
      process.env.NODE_ENV = 'development';
      process.env.COOKIE_SECURE = 'true';
      service = new AuthCookieService();

      service.setAuthCookies(replyMock, tokens);

      expect(setCookieCalls).toHaveLength(2);
      expect(setCookieCalls[0]?.[2]).toEqual(
        expect.objectContaining({ secure: true, sameSite: 'lax' }),
      );
      expect(setCookieCalls[1]?.[2]).toEqual(
        expect.objectContaining({ secure: true, sameSite: 'lax' }),
      );
    });

    it('should keep secure cookies in production even when COOKIE_SECURE is false', () => {
      process.env.COOKIE_SECURE = 'false';
      service = new AuthCookieService();

      service.setAuthCookies(replyMock, tokens);

      expect(setCookieCalls).toHaveLength(2);
      expect(setCookieCalls[0]?.[2]).toEqual(
        expect.objectContaining({ secure: true, sameSite: 'lax' }),
      );
      expect(setCookieCalls[1]?.[2]).toEqual(
        expect.objectContaining({ secure: true, sameSite: 'lax' }),
      );
    });

    it('should not default domain when COOKIE_DOMAIN is not set in production', () => {
      delete process.env.COOKIE_DOMAIN;
      service = new AuthCookieService();

      service.setAuthCookies(replyMock, tokens);

      expect(setCookieCalls).toHaveLength(2);
      expect(setCookieCalls[0]?.[2]).not.toHaveProperty('domain');
      expect(setCookieCalls[1]?.[2]).not.toHaveProperty('domain');
    });

    it('should set explicit maxAge durations in seconds', () => {
      service.setAuthCookies(replyMock, tokens);

      expect(setCookieCalls[0]?.[2]).toEqual(
        expect.objectContaining({ maxAge: 900 }),
      );
      expect(setCookieCalls[1]?.[2]).toEqual(
        expect.objectContaining({ maxAge: 604800 }),
      );
    });
  });

  describe('clearAuthCookies', () => {
    it('should clear access and refresh cookies with production options', () => {
      service.clearAuthCookies(replyMock);

      expect(clearCookieCalls).toHaveLength(2);

      expect(clearCookieCalls[0]).toEqual([
        'access_token',
        expect.objectContaining({
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          domain: 'example.com',
          expires: new Date(0),
        }),
      ]);

      expect(clearCookieCalls[1]).toEqual([
        'refresh_token',
        expect.objectContaining({
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          domain: 'example.com',
          expires: new Date(0),
        }),
      ]);
    });

    it('should use HTTP-compatible clear options outside production', () => {
      process.env.NODE_ENV = 'test';
      service = new AuthCookieService();

      service.clearAuthCookies(replyMock);

      expect(clearCookieCalls).toHaveLength(2);

      const firstOptions = clearCookieCalls[0]?.[1];
      const secondOptions = clearCookieCalls[1]?.[1];

      expect(firstOptions).toBeDefined();
      expect(secondOptions).toBeDefined();

      expect(firstOptions).not.toHaveProperty('domain');
      expect(secondOptions).not.toHaveProperty('domain');
      expect(firstOptions).toEqual(
        expect.objectContaining({ secure: false, sameSite: 'lax' }),
      );
      expect(secondOptions).toEqual(
        expect.objectContaining({ secure: false, sameSite: 'lax' }),
      );
    });
  });

  describe('logout compatibility', () => {
    it.each([
      ['development HTTP', 'development', undefined, false],
      ['development HTTPS', 'development', 'true', true],
      ['production', 'production', undefined, true],
    ])(
      'should use compatible creation and removal options in %s',
      (_label, nodeEnv, cookieSecure, expectedSecure) => {
        process.env.NODE_ENV = nodeEnv;

        if (cookieSecure === undefined) {
          delete process.env.COOKIE_SECURE;
        } else {
          process.env.COOKIE_SECURE = cookieSecure;
        }

        service = new AuthCookieService();

        service.setAuthCookies(replyMock, tokens);
        service.clearAuthCookies(replyMock);

        const setAccessOptions = setCookieCalls[0]?.[2] as CookieOptions;
        const setRefreshOptions = setCookieCalls[1]?.[2] as CookieOptions;
        const clearAccessOptions = clearCookieCalls[0]?.[1] as CookieOptions;
        const clearRefreshOptions = clearCookieCalls[1]?.[1] as CookieOptions;

        for (const key of ['path', 'domain', 'secure', 'sameSite']) {
          expect(clearAccessOptions[key]).toBe(setAccessOptions[key]);
          expect(clearRefreshOptions[key]).toBe(setRefreshOptions[key]);
        }

        expect(setAccessOptions).toEqual(
          expect.objectContaining({
            secure: expectedSecure,
            sameSite: 'lax',
            maxAge: 900,
          }),
        );
        expect(setRefreshOptions).toEqual(
          expect.objectContaining({
            secure: expectedSecure,
            sameSite: 'lax',
            maxAge: 604800,
          }),
        );
        expect(clearAccessOptions).toEqual(
          expect.objectContaining({ expires: new Date(0) }),
        );
        expect(clearRefreshOptions).toEqual(
          expect.objectContaining({ expires: new Date(0) }),
        );
        expect(clearAccessOptions).not.toHaveProperty('maxAge');
        expect(clearRefreshOptions).not.toHaveProperty('maxAge');
      },
    );
  });
});
