import { Injectable } from '@nestjs/common';
import { FastifyReply } from 'fastify';

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

const ACCESS_COOKIE_MAX_AGE_SECONDS = 15 * 60;
const REFRESH_COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

type AuthCookieOptions = {
  path: '/';
  httpOnly: true;
  secure: boolean;
  sameSite: 'lax';
  domain?: string;
};

@Injectable()
export class AuthCookieService {
  private cookieDomain?: string;

  constructor() {
    this.cookieDomain = process.env.COOKIE_DOMAIN;
  }

  private shouldUseSecureCookies(): boolean {
    if (process.env.NODE_ENV === 'production') {
      return true;
    }

    if (process.env.NODE_ENV === 'test') {
      return false;
    }

    return process.env.COOKIE_SECURE === 'true';
  }

  private getCookieOptions(): AuthCookieOptions {
    const isProduction = process.env.NODE_ENV === 'production';

    return {
      path: '/',
      httpOnly: true,
      secure: this.shouldUseSecureCookies(),
      sameSite: 'lax',
      ...(isProduction && this.cookieDomain && { domain: this.cookieDomain }),
    };
  }

  setAuthCookies(reply: FastifyReply, tokens: AuthTokens) {
    const opts = this.getCookieOptions();

    reply.setCookie('access_token', tokens.accessToken, {
      ...opts,
      maxAge: ACCESS_COOKIE_MAX_AGE_SECONDS,
    });

    reply.setCookie('refresh_token', tokens.refreshToken, {
      ...opts,
      maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
    });
  }

  clearAuthCookies(reply: FastifyReply) {
    const opts = this.getCookieOptions();

    reply.clearCookie('access_token', {
      ...opts,
      expires: new Date(0),
    });

    reply.clearCookie('refresh_token', {
      ...opts,
      expires: new Date(0),
    });
  }
}
