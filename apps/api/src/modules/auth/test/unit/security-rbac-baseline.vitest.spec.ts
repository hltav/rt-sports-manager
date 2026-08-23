import 'reflect-metadata';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  process.env.PASSWORD_PEPPER =
    process.env.PASSWORD_PEPPER ?? 'rts-71-test-pepper';
});

import { Roles } from '../../../../libs/common/decorator/roles.decorator';
import { RolesGuard } from '../../../../libs/common/guards/roles.guard';
import { CreateUserSchema } from '../../../../libs/common/dto/user/createUser.dto';
import { UpdateUserSchema } from '../../../../libs/common/dto/user/updateUser.dto';
import { CryptoService } from '../../../../libs/crypto/services/crypto.service';
import type { PasswordService } from '../../../../libs/crypto/services/password.service';
import { PrismaService } from '../../../../libs/database/prisma';
import { EncryptionService } from '../../../../libs/EncryptedData/services/encryptedData.service';
import { EmailService } from '../../../../libs/services/mailer/mail.service';
import { RegisterUserService } from '../../services/registerUser.service';

function createHttpContext(
  handler: () => void,
  user?: { id: number; role: Role },
): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => class TestController {},
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RTS-71 security RBAC baseline characterization', () => {
  describe('public user DTOs', () => {
    it('RTS-72 security regression: public registration DTO rejects administrative role', () => {
      const parsed = CreateUserSchema.safeParse({
        firstname: 'Ada',
        lastname: 'Lovelace',
        nickname: 'ada-admin',
        email: 'ada@example.com',
        password: 'secret123',
        role: Role.ADMIN,
      });

      expect(parsed.success).toBe(false);
    });

    it('RTS-72 security regression: common update DTO rejects role, isActive and refreshToken', () => {
      const parsed = UpdateUserSchema.safeParse({
        role: Role.SUPER_ADMIN,
        isActive: false,
        refreshToken: 'attacker-controlled-token',
      });

      expect(parsed.success).toBe(false);
    });
  });

  describe('registration and update services', () => {
    it('RTS-72 security regression: public registration persists USER despite caller-supplied administrative role', async () => {
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue(null),
          create: vi.fn().mockResolvedValue({
            id: 71,
            firstname: 'encrypted:Ada',
            lastname: 'encrypted:Lovelace',
            nickname: 'encrypted:ada-admin',
            email: 'encrypted:ada@example.com',
            role: Role.USER,
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
            updatedAt: new Date('2026-01-01T00:00:00.000Z'),
          }),
        },
        emailVerification: {
          create: vi.fn().mockResolvedValue({ id: 1 }),
        },
      };
      const crypto = {
        hashPassword: vi.fn().mockResolvedValue('hashed-password'),
      };
      const mailService = {
        sendEmailConfirmation: vi.fn().mockResolvedValue(undefined),
      };
      const encryptionService = {
        encrypt: vi.fn((value: string) => `encrypted:${value}`),
        decrypt: vi.fn((value: string) => value.replace(/^encrypted:/, '')),
        generateSearchableHash: vi.fn(
          (value: string) => `hash:${value.toLowerCase()}`,
        ),
      };
      const service = new RegisterUserService(
        prisma as unknown as PrismaService,
        crypto as unknown as CryptoService,
        mailService as unknown as EmailService,
        encryptionService as unknown as EncryptionService,
      );

      const result = await service.execute({
        firstname: 'Ada',
        lastname: 'Lovelace',
        nickname: 'ada-admin',
        email: 'ada@example.com',
        password: 'secret123',
        role: Role.ADMIN,
        refreshToken: 'attacker-controlled-token',
      } as never);

      const createCalls = prisma.user.create.mock.calls as unknown as Array<
        [{ data: { role: Role } }]
      >;

      expect(createCalls[0][0].data).not.toHaveProperty(
        'refreshToken',
        'attacker-controlled-token',
      );
      expect(createCalls[0][0].data.role).toBe(Role.USER);
      expect(result.role).toBe(Role.USER);
    });

    it('RTS-72 security regression: self update does not pass role, isActive or refreshToken through', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 10,
            role: Role.USER,
          }),
          update: vi.fn().mockResolvedValue({
            id: 10,
            firstname: 'Ada',
            lastname: 'Lovelace',
            nickname: 'ada-user',
            email: 'ada@example.com',
          }),
        },
      };
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await service.update(
        10,
        {
          firstname: 'Grace',
          role: Role.SUPER_ADMIN,
          isActive: false,
          refreshToken: 'attacker-controlled-token',
        } as never,
        { id: 10, role: Role.USER },
      );

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            firstname: 'Grace',
          },
        }),
      );
    });

    it('RTS-72 security regression: refresh token updates use an internal command', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 10,
            role: Role.USER,
          }),
          update: vi.fn().mockResolvedValue({
            id: 10,
          }),
        },
      };
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await service.updateRefreshToken(10, 'hashed-refresh-token');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { refreshToken: 'hashed-refresh-token' },
      });
    });

    it('RTS-74 missing protected-owner baseline: regular SUPER_ADMIN can currently demote another SUPER_ADMIN', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            role: Role.SUPER_ADMIN,
          }),
          update: vi.fn().mockResolvedValue({
            id: 1,
            firstname: 'Owner',
            lastname: 'User',
            nickname: 'owner',
            email: 'owner@example.com',
          }),
        },
      };
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await service.updateRole(1, Role.USER, { id: 2, role: Role.SUPER_ADMIN });

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1 },
          data: { role: Role.USER },
        }),
      );
    });
  });

  describe('@Roles metadata and RolesGuard behavior', () => {
    it('RTS-73 known vulnerable baseline: @Roles stores controller metadata, but RolesGuard currently ignores class metadata', () => {
      @Roles(Role.SUPER_ADMIN)
      class ControllerWithClassRoles {}

      const handler = () => undefined;
      const reflector = new Reflector();
      const guard = new RolesGuard(reflector);
      const context = {
        getHandler: () => handler,
        getClass: () => ControllerWithClassRoles,
        switchToHttp: () => ({
          getRequest: () => ({ user: { id: 1, role: Role.USER } }),
        }),
      } as unknown as ExecutionContext;

      expect(Reflect.getMetadata('roles', ControllerWithClassRoles)).toEqual([
        Role.SUPER_ADMIN,
      ]);
      expect(guard.canActivate(context)).toBe(true);
    });

    it('RTS-73 known vulnerable baseline: @Roles method metadata is currently enforced by hierarchy threshold', () => {
      class ControllerWithMethodRoles {
        @Roles(Role.SUPER_ADMIN)
        handler() {
          return undefined;
        }
      }

      const reflector = new Reflector();
      const guard = new RolesGuard(reflector);
      const handler = Object.getOwnPropertyDescriptor(
        ControllerWithMethodRoles.prototype,
        'handler',
      )?.value as () => void;

      expect(Reflect.getMetadata('roles', handler)).toEqual([Role.SUPER_ADMIN]);
      expect(() =>
        guard.canActivate(
          createHttpContext(handler, { id: 1, role: Role.USER }),
        ),
      ).toThrow(ForbiddenException);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 2, role: Role.SUPER_ADMIN }),
        ),
      ).toBe(true);
    });

    it('RTS-73 known vulnerable baseline: multiple roles currently use max hierarchy instead of OR semantics', () => {
      class ControllerWithMultipleRoles {
        @Roles(Role.SUPPORT, Role.SUPER_ADMIN)
        handler() {
          return undefined;
        }
      }

      const guard = new RolesGuard(new Reflector());
      const handler = Object.getOwnPropertyDescriptor(
        ControllerWithMultipleRoles.prototype,
        'handler',
      )?.value as () => void;

      expect(Reflect.getMetadata('roles', handler)).toEqual([
        Role.SUPPORT,
        Role.SUPER_ADMIN,
      ]);
      expect(() =>
        guard.canActivate(
          createHttpContext(handler, { id: 1, role: Role.SUPPORT }),
        ),
      ).toThrow(ForbiddenException);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 2, role: Role.SUPER_ADMIN }),
        ),
      ).toBe(true);
    });

    it('RTS-73 known vulnerable baseline: current hierarchy allows higher roles on USER or TEST_USER resources', () => {
      class UserResourceController {
        @Roles(Role.USER, Role.TEST_USER)
        handler() {
          return undefined;
        }
      }

      const guard = new RolesGuard(new Reflector());
      const handler = Object.getOwnPropertyDescriptor(
        UserResourceController.prototype,
        'handler',
      )?.value as () => void;

      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 1, role: Role.SUPPORT }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 2, role: Role.ADMIN }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 3, role: Role.SUPER_ADMIN }),
        ),
      ).toBe(true);
    });
  });
});
