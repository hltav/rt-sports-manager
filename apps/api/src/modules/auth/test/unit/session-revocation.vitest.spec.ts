import 'reflect-metadata';
import { ExecutionContext, ForbiddenException, Type } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from 'src/generated/prisma/client';
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'rts-78-test-secret';
  process.env.PASSWORD_PEPPER =
    process.env.PASSWORD_PEPPER ?? 'rts-78-test-pepper';
});

import { Roles } from '../../../../libs/common/decorator/roles.decorator';
import { RolesGuard } from '../../../../libs/common/guards/roles.guard';
import type { CryptoService } from '../../../../libs/crypto/services/crypto.service';
import type { EncryptionService } from '../../../../libs/EncryptedData/services/encryptedData.service';
import type { UsersService } from '../../../users/users.service';
import { RefreshTokenService } from '../../services/refreshToken.service';
import { SignInVerifyService } from '../../services/signInVerify.service';
import { JwtStrategy } from '../../strategy/jwt.strategy';

function createHttpContext(
  handler: () => void,
  user?: { id: number; role: Role },
  controller: Type<unknown> = class TestController {},
): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RTS-78 session revocation and current authorization state', () => {
  it('downgrade + old access token: admin endpoint uses the current database role', async () => {
    class AdminOnlyController {
      @Roles(Role.ADMIN)
      handler() {
        return undefined;
      }
    }

    const usersService = {
      findAuthAccessUserByIdSystem: vi.fn().mockResolvedValue({
        id: 1,
        email: 'owner@example.com',
        nickname: 'owner',
        role: Role.USER,
        isActive: true,
      }),
    } as unknown as UsersService;
    const strategy = new JwtStrategy(usersService, {
      get: vi.fn(() => 'rts-78-test-secret'),
    } as never);
    const guard = new RolesGuard(new Reflector());
    const handler = Object.getOwnPropertyDescriptor(
      AdminOnlyController.prototype,
      'handler',
    )?.value as () => void;

    const currentUser = await strategy.validate({
      sub: 1,
      email: 'owner@example.com',
      nickname: 'owner',
      role: Role.SUPER_ADMIN,
    });

    expect(currentUser.role).toBe(Role.USER);
    expect(() =>
      guard.canActivate(
        createHttpContext(
          handler,
          { id: currentUser.id, role: currentUser.role },
          AdminOnlyController,
        ),
      ),
    ).toThrow(ForbiddenException);
  });

  it('suspension + old access token: protected requests reject inactive users', async () => {
    const usersService = {
      findAuthAccessUserByIdSystem: vi.fn().mockResolvedValue({
        id: 2,
        email: 'inactive@example.com',
        nickname: 'inactive',
        role: Role.USER,
        isActive: false,
      }),
    } as unknown as UsersService;
    const strategy = new JwtStrategy(usersService, {
      get: vi.fn(() => 'rts-78-test-secret'),
    } as never);

    await expect(
      strategy.validate({
        sub: 2,
        email: 'inactive@example.com',
        nickname: 'inactive',
        role: Role.USER,
      }),
    ).rejects.toThrow();
  });

  it('missing user + old access token: protected requests reject deleted accounts', async () => {
    const usersService = {
      findAuthAccessUserByIdSystem: vi.fn().mockResolvedValue(null),
    } as unknown as UsersService;
    const strategy = new JwtStrategy(usersService, {
      get: vi.fn(() => 'rts-78-test-secret'),
    } as never);

    await expect(
      strategy.validate({
        sub: 3,
        email: 'deleted@example.com',
        nickname: 'deleted',
        role: Role.ADMIN,
      }),
    ).rejects.toThrow();
  });

  it('suspension + refresh: refresh rejects inactive users', async () => {
    const updateRefreshToken = vi.fn();
    const usersService = {
      findAuthRefreshUserByIdSystem: vi.fn().mockResolvedValue({
        id: 4,
        email: 'inactive@example.com',
        nickname: 'inactive',
        role: Role.ADMIN,
        isActive: false,
        refreshToken: 'hashed-current-refresh',
      }),
      updateRefreshToken,
    } as unknown as UsersService;
    const service = new RefreshTokenService(
      {
        verify: vi.fn().mockReturnValue({
          sub: 4,
          email: 'inactive@example.com',
          nickname: 'inactive',
          role: Role.ADMIN,
        }),
        sign: vi.fn(),
      } as unknown as JwtService,
      usersService,
      {
        comparePassword: vi.fn().mockResolvedValue(true),
        hashPassword: vi.fn(),
      } as unknown as CryptoService,
    );

    await expect(service.execute('old-refresh-token')).rejects.toThrow();
    expect(updateRefreshToken).not.toHaveBeenCalled();
  });

  it('downgrade + refresh: new tokens are emitted with the current database role', async () => {
    const updateRefreshToken = vi.fn().mockResolvedValue(undefined);
    const usersService = {
      findAuthRefreshUserByIdSystem: vi.fn().mockResolvedValue({
        id: 5,
        email: 'downgraded@example.com',
        nickname: 'downgraded',
        role: Role.USER,
        isActive: true,
        refreshToken: 'hashed-current-refresh',
      }),
      updateRefreshToken,
    } as unknown as UsersService;
    const service = new RefreshTokenService(
      {
        verify: vi.fn().mockReturnValue({
          sub: 5,
          email: 'downgraded@example.com',
          nickname: 'downgraded',
          role: Role.SUPER_ADMIN,
        }),
        sign: vi.fn(
          (payload: { role: Role }, options: { expiresIn: string }) =>
            `${options.expiresIn}:${payload.role}`,
        ),
      } as unknown as JwtService,
      usersService,
      {
        comparePassword: vi.fn().mockResolvedValue(true),
        hashPassword: vi.fn().mockResolvedValue('hashed-new-refresh'),
      } as unknown as CryptoService,
    );

    const result = await service.execute('current-refresh-token');

    expect(result.accessToken).toBe('15m:USER');
    expect(result.refreshToken).toBe('7d:USER');
    expect(updateRefreshToken).toHaveBeenCalledWith(5, 'hashed-new-refresh');
  });

  it('/auth/me after downgrade: response uses current database role', async () => {
    const findAuthAccessUserByIdSystem = vi.fn().mockResolvedValue({
      id: 6,
      email: 'downgraded@example.com',
      nickname: 'downgraded',
      role: Role.USER,
      isActive: true,
    });
    const findUserById = vi.fn().mockResolvedValue({
      id: 6,
      firstname: 'Downgraded',
      lastname: 'User',
      nickname: 'downgraded',
      email: 'downgraded@example.com',
      role: Role.USER,
      clientData: null,
    });
    const usersService = {
      findAuthAccessUserByIdSystem,
      findUserById,
    } as unknown as UsersService;
    const service = new SignInVerifyService(
      usersService,
      {
        verifyJwt: vi.fn().mockReturnValue({
          sub: 6,
          email: 'downgraded@example.com',
          nickname: 'downgraded',
          role: Role.SUPER_ADMIN,
        }),
      } as unknown as CryptoService,
      {
        decrypt: vi.fn((value: string) => value),
      } as unknown as EncryptionService,
    );

    const result = await service.execute('old-access-token');

    expect(result.role).toBe(Role.USER);
    expect(findAuthAccessUserByIdSystem).toHaveBeenCalledWith(6);
    expect(findUserById).toHaveBeenCalledWith(6, {
      id: 6,
      role: Role.SUPER_ADMIN,
    });
  });

  it('/auth/me after suspension: inactive users are rejected before profile lookup', async () => {
    const findUserById = vi.fn();
    const usersService = {
      findAuthAccessUserByIdSystem: vi.fn().mockResolvedValue({
        id: 7,
        email: 'inactive@example.com',
        nickname: 'inactive',
        role: Role.USER,
        isActive: false,
      }),
      findUserById,
    } as unknown as UsersService;
    const service = new SignInVerifyService(
      usersService,
      {
        verifyJwt: vi.fn().mockReturnValue({
          sub: 7,
          email: 'inactive@example.com',
          nickname: 'inactive',
          role: Role.USER,
        }),
      } as unknown as CryptoService,
      {
        decrypt: vi.fn((value: string) => value),
      } as unknown as EncryptionService,
    );

    await expect(service.execute('old-access-token')).rejects.toThrow();
    expect(findUserById).not.toHaveBeenCalled();
  });

  it('/auth/me with deleted account: missing users are rejected before profile lookup', async () => {
    const findUserById = vi.fn();
    const usersService = {
      findAuthAccessUserByIdSystem: vi.fn().mockResolvedValue(null),
      findUserById,
    } as unknown as UsersService;
    const service = new SignInVerifyService(
      usersService,
      {
        verifyJwt: vi.fn().mockReturnValue({
          sub: 8,
          email: 'deleted@example.com',
          nickname: 'deleted',
          role: Role.ADMIN,
        }),
      } as unknown as CryptoService,
      {
        decrypt: vi.fn((value: string) => value),
      } as unknown as EncryptionService,
    );

    await expect(service.execute('old-access-token')).rejects.toThrow();
    expect(findUserById).not.toHaveBeenCalled();
  });
});
