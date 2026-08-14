import { FastifyReply } from 'fastify';
import {
    AuthCookieService,
    type AuthTokens,
} from '../../services/authCookies.service';

type SetCookieArgs = Parameters<FastifyReply['setCookie']>;
type ClearCookieArgs = Parameters<FastifyReply['clearCookie']>;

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
          sameSite: 'none',
          domain: 'example.com',
          maxAge: 15 * 60 * 1000,
        }),
      ]);

      expect(setCookieCalls[1]).toEqual([
        'refresh_token',
        'refresh-token-value',
        expect.objectContaining({
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'none',
          domain: 'example.com',
          maxAge: 7 * 24 * 60 * 60 * 1000,
        }),
      ]);
    });

    it('should not include domain outside production', () => {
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
          sameSite: 'none',
          domain: 'example.com',
          maxAge: 0,
          expires: new Date(0),
        }),
      ]);

      expect(clearCookieCalls[1]).toEqual([
        'refresh_token',
        expect.objectContaining({
          path: '/',
          httpOnly: true,
          secure: true,
          sameSite: 'none',
          domain: 'example.com',
          maxAge: 0,
          expires: new Date(0),
        }),
      ]);
    });

    it('should not include domain outside production when clearing cookies', () => {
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
    });
  });
});
