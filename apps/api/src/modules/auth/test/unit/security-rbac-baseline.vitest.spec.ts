import 'reflect-metadata';
import { ExecutionContext, ForbiddenException, Type } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from 'src/generated/prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.hoisted(() => {
  process.env.PASSWORD_PEPPER =
    process.env.PASSWORD_PEPPER ?? 'rts-71-test-pepper';
});

import { Roles } from '../../../../libs/common/decorator/roles.decorator';
import { RolesGuard } from '../../../../libs/common/guards/roles.guard';
import { CreateUserSchema } from '../../../../libs/common/dto/user/createUser.dto';
import { UpdateUserSchema } from '../../../../libs/common/dto/user/updateUser.dto';
import { ChangeUserRoleSchema } from '../../../admin/schemas/userRole.schema';
import { CryptoService } from '../../../../libs/crypto/services/crypto.service';
import type { PasswordService } from '../../../../libs/crypto/services/password.service';
import { PrismaService } from '../../../../libs/database/prisma';
import { EncryptionService } from '../../../../libs/EncryptedData/services/encryptedData.service';
import { EmailService } from '../../../../libs/services/mailer/mail.service';
import { RegisterUserService } from '../../services/registerUser.service';
import { AdminUsersController } from '../../../admin/controllers/adminUsers.controller';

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

function withMockTransaction<T extends object>(client: T) {
  return {
    ...client,
    $transaction: vi.fn(<R>(callback: (tx: T) => R | Promise<R>) =>
      callback(client),
    ),
  };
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

    it('RTS-74 security regression: public registration DTO rejects system owner marker', () => {
      const parsed = CreateUserSchema.safeParse({
        firstname: 'Ada',
        lastname: 'Lovelace',
        nickname: 'ada-owner',
        email: 'ada-owner@example.com',
        password: 'secret123',
        isSystemOwner: true,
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

    it('RTS-74 security regression: write DTOs reject system owner marker', () => {
      expect(
        UpdateUserSchema.safeParse({
          firstname: 'Grace',
          isSystemOwner: true,
        }).success,
      ).toBe(false);
      expect(
        ChangeUserRoleSchema.safeParse({
          role: Role.SUPER_ADMIN,
          isSystemOwner: true,
        }).success,
      ).toBe(false);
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

    it('RTS-78 security regression: TEST_USER can update only their own safe profile fields', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 20,
            role: Role.USER,
          }),
          update: vi.fn().mockResolvedValue({
            id: 20,
            firstname: 'Grace',
            lastname: 'Hopper',
            nickname: 'grace-user',
            email: 'grace@example.com',
          }),
        },
      };
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await service.update(
        20,
        {
          firstname: 'Grace',
          role: Role.SUPER_ADMIN,
          isActive: false,
        } as never,
        { id: 20, role: Role.TEST_USER },
      );

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 20 },
          data: { firstname: 'Grace' },
        }),
      );

      await expect(
        service.update(
          21,
          { firstname: 'Other' },
          { id: 20, role: Role.TEST_USER },
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('RTS-78 security regression: SUPPORT cannot update profile routes by hierarchy accident', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 30,
            role: Role.USER,
          }),
          update: vi.fn(),
        },
      };
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await expect(
        service.update(
          30,
          { firstname: 'Support' },
          { id: 30, role: Role.SUPPORT },
        ),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('RTS-78 security regression: TEST_USER and SUPPORT cannot view arbitrary users by hierarchy accident', async () => {
      const { UserFindService } =
        await import('../../../users/services/find-users.service');
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 41,
            firstname: 'Ada',
            lastname: 'Lovelace',
            nickname: 'ada',
            email: 'ada@example.com',
            role: Role.USER,
            isSystemOwner: false,
            clientData: null,
          }),
        },
      };
      const service = new UserFindService(
        prisma as unknown as PrismaService,
        {} as unknown as EncryptionService,
      );

      await expect(
        service.findUserById(41, { id: 40, role: Role.TEST_USER }),
      ).rejects.toThrow(ForbiddenException);
      await expect(
        service.findUserById(41, { id: 41, role: Role.SUPPORT }),
      ).rejects.toThrow(ForbiddenException);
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

    it('RTS-74 security regression: regular SUPER_ADMIN cannot demote a protected owner', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            role: Role.SUPER_ADMIN,
            isSystemOwner: true,
          }),
          update: vi.fn(),
        },
      });
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await expect(
        service.updateRole(1, Role.USER, { id: 2, role: Role.SUPER_ADMIN }),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('RTS-74 security regression: protected owner cannot demote own account', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            role: Role.SUPER_ADMIN,
            isSystemOwner: true,
          }),
          update: vi.fn(),
        },
      });
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await expect(
        service.updateRole(1, Role.ADMIN, { id: 1, role: Role.SUPER_ADMIN }),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('RTS-74 security regression: regular SUPER_ADMIN cannot deactivate a protected owner', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            role: Role.SUPER_ADMIN,
            isSystemOwner: true,
          }),
          update: vi.fn(),
        },
      });
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await expect(
        service.updateActiveState(1, false, {
          id: 2,
          role: Role.SUPER_ADMIN,
        }),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('RTS-74 security regression: protected owner cannot deactivate own account', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            role: Role.SUPER_ADMIN,
            isSystemOwner: true,
          }),
          update: vi.fn(),
        },
      });
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await expect(
        service.updateActiveState(1, false, {
          id: 1,
          role: Role.SUPER_ADMIN,
        }),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('RTS-74 security regression: protected owner can update own safe profile fields only', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            role: Role.SUPER_ADMIN,
            isSystemOwner: true,
          }),
          update: vi.fn().mockResolvedValue({
            id: 1,
            firstname: 'Safe',
            lastname: 'Owner',
            nickname: 'owner',
            email: 'owner@example.com',
            isSystemOwner: true,
          }),
        },
      };
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await service.update(
        1,
        {
          firstname: 'Safe',
          isSystemOwner: false,
        } as never,
        { id: 1, role: Role.SUPER_ADMIN },
      );

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1 },
          data: { firstname: 'Safe' },
        }),
      );
    });

    it('RTS-74 security regression: regular SUPER_ADMIN cannot delete a protected owner', async () => {
      const { UserDeleteService } =
        await import('../../../users/services/delete-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            firstname: 'Owner',
            lastname: 'User',
            nickname: 'owner',
            email: 'owner@example.com',
            password: 'hashed-password',
            role: Role.SUPER_ADMIN,
            isSystemOwner: true,
          }),
          count: vi.fn(),
          delete: vi.fn(),
        },
        emailVerification: {
          deleteMany: vi.fn(),
        },
      });
      const service = new UserDeleteService(prisma as unknown as PrismaService);

      await expect(
        service.delete(1, { id: 2, role: Role.SUPER_ADMIN }),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.user.delete).not.toHaveBeenCalled();
    });

    it('RTS-74 security regression: protected owner cannot delete own account', async () => {
      const { UserDeleteService } =
        await import('../../../users/services/delete-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            firstname: 'Owner',
            lastname: 'User',
            nickname: 'owner',
            email: 'owner@example.com',
            password: 'hashed-password',
            role: Role.SUPER_ADMIN,
            isSystemOwner: true,
          }),
          count: vi.fn(),
          delete: vi.fn(),
        },
        emailVerification: {
          deleteMany: vi.fn(),
        },
      });
      const service = new UserDeleteService(prisma as unknown as PrismaService);

      await expect(
        service.delete(1, { id: 1, role: Role.SUPER_ADMIN }),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.user.delete).not.toHaveBeenCalled();
    });

    it('RTS-74 security regression: protected owner can administer a common account', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 2,
            role: Role.USER,
            isSystemOwner: false,
          }),
          update: vi.fn().mockResolvedValue({
            id: 2,
            firstname: 'Common',
            lastname: 'User',
            nickname: 'common',
            email: 'common@example.com',
            isSystemOwner: false,
          }),
        },
      });
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await service.updateRole(2, Role.ADMIN, {
        id: 1,
        role: Role.SUPER_ADMIN,
      });

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 2 },
          data: { role: Role.ADMIN, refreshToken: null },
        }),
      );
    });

    it('RTS-74 security regression: regular SUPER_ADMIN still administers non-protected accounts', async () => {
      const { UserUpdateService } =
        await import('../../../users/services/update-users.service');
      const prisma = withMockTransaction({
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: 3,
            role: Role.USER,
            isSystemOwner: false,
          }),
          update: vi.fn().mockResolvedValue({
            id: 3,
            firstname: 'Common',
            lastname: 'User',
            nickname: 'common',
            email: 'common@example.com',
            isSystemOwner: false,
          }),
        },
      });
      const service = new UserUpdateService(
        prisma as unknown as PrismaService,
        { hash: vi.fn() } as unknown as PasswordService,
      );

      await service.updateActiveState(3, false, {
        id: 2,
        role: Role.SUPER_ADMIN,
      });

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 3 },
          data: { isActive: false, refreshToken: null },
        }),
      );
    });

    it('RTS-74 security regression: database migration restricts owner to active SUPER_ADMIN', () => {
      const workspaceMigrationPath = join(
        process.cwd(),
        'prisma/migrations/20260823131000_add_system_owner_to_users/migration.sql',
      );
      const rootMigrationPath = join(
        process.cwd(),
        'apps/api/prisma/migrations/20260823131000_add_system_owner_to_users/migration.sql',
      );
      const migration = readFileSync(
        existsSync(workspaceMigrationPath)
          ? workspaceMigrationPath
          : rootMigrationPath,
        'utf8',
      );

      expect(migration).toContain(
        '"isSystemOwner" BOOLEAN NOT NULL DEFAULT false',
      );
      expect(migration).toContain('"role" = \'SUPER_ADMIN\'');
      expect(migration).toContain('"isActive" = true');
      expect(migration).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/i);
      expect(migration).not.toMatch(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
      );
    });
  });

  describe('@Roles metadata and RolesGuard behavior', () => {
    it('RTS-73 security regression: controller @Roles metadata is applied to handlers', () => {
      @Roles(Role.SUPER_ADMIN)
      class ControllerWithClassRoles {}

      const handler = () => undefined;
      const reflector = new Reflector();
      const guard = new RolesGuard(reflector);

      expect(Reflect.getMetadata('roles', ControllerWithClassRoles)).toEqual([
        Role.SUPER_ADMIN,
      ]);
      expect(() =>
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 1, role: Role.USER },
            ControllerWithClassRoles,
          ),
        ),
      ).toThrow(ForbiddenException);
      expect(
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 2, role: Role.SUPER_ADMIN },
            ControllerWithClassRoles,
          ),
        ),
      ).toBe(true);
    });

    it('RTS-73 security regression: method @Roles metadata is applied to handlers', () => {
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

    it('RTS-73 security regression: method @Roles metadata overrides controller metadata', () => {
      @Roles(Role.USER)
      class ControllerWithOverrideRoles {
        @Roles(Role.ADMIN)
        handler() {
          return undefined;
        }
      }

      const guard = new RolesGuard(new Reflector());
      const handler = Object.getOwnPropertyDescriptor(
        ControllerWithOverrideRoles.prototype,
        'handler',
      )?.value as () => void;

      expect(
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 1, role: Role.ADMIN },
            ControllerWithOverrideRoles,
          ),
        ),
      ).toBe(true);
      expect(() =>
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 2, role: Role.USER },
            ControllerWithOverrideRoles,
          ),
        ),
      ).toThrow(ForbiddenException);
    });

    it('RTS-78 security regression: admin user update route inherits ADMIN+ access only', () => {
      const guard = new RolesGuard(new Reflector());
      const handler = Object.getOwnPropertyDescriptor(
        AdminUsersController.prototype,
        'update',
      )?.value as () => void;

      expect(Reflect.getMetadata('roles', handler)).toBeUndefined();
      expect(
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 1, role: Role.ADMIN },
            AdminUsersController,
          ),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 2, role: Role.SUPER_ADMIN },
            AdminUsersController,
          ),
        ),
      ).toBe(true);
      expect(() =>
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 3, role: Role.USER },
            AdminUsersController,
          ),
        ),
      ).toThrow(ForbiddenException);
      expect(() =>
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 4, role: Role.TEST_USER },
            AdminUsersController,
          ),
        ),
      ).toThrow(ForbiddenException);
      expect(() =>
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 5, role: Role.SUPPORT },
            AdminUsersController,
          ),
        ),
      ).toThrow(ForbiddenException);
    });

    it('RTS-73 security regression: role checks use hierarchical OR semantics', () => {
      class SupportController {
        @Roles(Role.SUPPORT)
        supportHandler() {
          return undefined;
        }

        @Roles(Role.ADMIN)
        adminHandler() {
          return undefined;
        }
      }

      const guard = new RolesGuard(new Reflector());
      const supportHandler = Object.getOwnPropertyDescriptor(
        SupportController.prototype,
        'supportHandler',
      )?.value as () => void;
      const adminHandler = Object.getOwnPropertyDescriptor(
        SupportController.prototype,
        'adminHandler',
      )?.value as () => void;

      expect(
        guard.canActivate(
          createHttpContext(supportHandler, { id: 1, role: Role.SUPPORT }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(supportHandler, { id: 2, role: Role.ADMIN }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(supportHandler, { id: 3, role: Role.SUPER_ADMIN }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(adminHandler, { id: 4, role: Role.SUPER_ADMIN }),
        ),
      ).toBe(true);
      expect(() =>
        guard.canActivate(
          createHttpContext(adminHandler, { id: 5, role: Role.SUPPORT }),
        ),
      ).toThrow(ForbiddenException);
    });

    it('RTS-73 security regression: multiple roles use OR semantics without collapsing to Math.max', () => {
      class ControllerWithMultipleRoles {
        @Roles(Role.SUPPORT, Role.ADMIN)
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
        Role.ADMIN,
      ]);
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
      expect(() =>
        guard.canActivate(
          createHttpContext(handler, { id: 4, role: Role.USER }),
        ),
      ).toThrow(ForbiddenException);
    });

    it('RTS-73 security regression: users without any allowed role are blocked', () => {
      class AdminResourceController {
        @Roles(Role.ADMIN)
        handler() {
          return undefined;
        }
      }

      const guard = new RolesGuard(new Reflector());
      const handler = Object.getOwnPropertyDescriptor(
        AdminResourceController.prototype,
        'handler',
      )?.value as () => void;

      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 1, role: Role.ADMIN }),
        ),
      ).toBe(true);
      expect(() =>
        guard.canActivate(
          createHttpContext(handler, { id: 2, role: Role.SUPPORT }),
        ),
      ).toThrow(ForbiddenException);
      expect(() =>
        guard.canActivate(
          createHttpContext(handler, { id: 3, role: Role.USER }),
        ),
      ).toThrow(ForbiddenException);
      expect(() =>
        guard.canActivate(
          createHttpContext(handler, { id: 4, role: Role.TEST_USER }),
        ),
      ).toThrow(ForbiddenException);
    });

    it('RTS-73 security regression: USER and TEST_USER are equivalent lowest-level roles', () => {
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
          createHttpContext(handler, { id: 1, role: Role.USER }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 2, role: Role.TEST_USER }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 3, role: Role.SUPPORT }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 4, role: Role.ADMIN }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 5, role: Role.SUPER_ADMIN }),
        ),
      ).toBe(true);
    });

    it('RTS-73 security regression: endpoints without @Roles preserve authenticated-route behavior', () => {
      class ControllerWithoutRoles {
        handler() {
          return undefined;
        }
      }

      const guard = new RolesGuard(new Reflector());
      const handler = Object.getOwnPropertyDescriptor(
        ControllerWithoutRoles.prototype,
        'handler',
      )?.value as () => void;

      expect(
        guard.canActivate(
          createHttpContext(
            handler,
            { id: 1, role: Role.USER },
            ControllerWithoutRoles,
          ),
        ),
      ).toBe(true);
    });

    it('RTS-73 security regression: empty @Roles metadata preserves authenticated-route behavior', () => {
      class ControllerWithEmptyRoles {
        @Roles()
        handler() {
          return undefined;
        }
      }

      const guard = new RolesGuard(new Reflector());
      const handler = Object.getOwnPropertyDescriptor(
        ControllerWithEmptyRoles.prototype,
        'handler',
      )?.value as () => void;

      expect(
        guard.canActivate(
          createHttpContext(handler, { id: 1, role: Role.USER }),
        ),
      ).toBe(true);
    });
  });
});
