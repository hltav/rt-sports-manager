import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SilentJwtAuthGuard } from '../../guards/silentJwtAuthGuard.guard';

describe('SilentJwtAuthGuard', () => {
  let guard: SilentJwtAuthGuard;

  const makeContext = (url: string): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ url }),
      }),
    }) as ExecutionContext;

  beforeEach(() => {
    const reflectorMock = {
      get: jest.fn(),
      getAll: jest.fn(),
      getAllAndOverride: jest.fn(),
      getAllAndMerge: jest.fn(),
    } as unknown as Reflector;

    guard = new SilentJwtAuthGuard(reflectorMock);
    jest.clearAllMocks();
  });

  it('should return user when url contains /logout and user exists', () => {
    const context = makeContext('/auth/logout');
    const user = { id: 1, email: 'test@test.com' };

    const result = guard.handleRequest(null, user, null, context);

    expect(result).toEqual(user);
  });

  it('should return null when url contains /logout and user is null', () => {
    const context = makeContext('/auth/logout');

    const result = guard.handleRequest(null, null, null, context);

    expect(result).toBeNull();
  });

  it('should throw the original error when err exists and url is not /logout', () => {
    const context = makeContext('/auth/profile');
    const error = new Error('Token expired');

    expect(() => guard.handleRequest(error, null, null, context)).toThrow(
      error,
    );
  });

  it('should throw UnauthorizedException when there is no user and no err and url is not /logout', () => {
    const context = makeContext('/auth/profile');

    expect(() => guard.handleRequest(null, null, null, context)).toThrow(
      UnauthorizedException,
    );
  });

  it('should return user when url is not /logout and user exists', () => {
    const context = makeContext('/auth/profile');
    const user = { id: 2, email: 'user@test.com' };

    const result = guard.handleRequest(null, user, null, context);

    expect(result).toEqual(user);
  });

  it('should throw UnauthorizedException when err is not an Error instance and user is missing', () => {
    const context = makeContext('/auth/profile');

    expect(() =>
      guard.handleRequest('invalid token', null, null, context),
    ).toThrow(UnauthorizedException);
  });
});
