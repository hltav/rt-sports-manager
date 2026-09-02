import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from 'src/generated/prisma/client';
import type { UsersService } from '../../../users/users.service';
import { JwtStrategy } from '../../strategy/jwt.strategy';

jest.mock('../../../users/users.service', () => ({
  UsersService: class UsersService {},
}));

describe('JwtStrategy', () => {
  const configService = {
    get: jest.fn((key: string) =>
      key === 'JWT_SECRET' ? 'test-secret' : null,
    ),
  } as unknown as ConfigService;

  it('uses current database role instead of stale token role', async () => {
    const findAuthAccessUserByIdSystem = jest.fn().mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      nickname: 'user',
      role: Role.USER,
      isActive: true,
    });
    const usersService = {
      findAuthAccessUserByIdSystem,
    } as unknown as UsersService;
    const strategy = new JwtStrategy(usersService, configService);

    const user = await strategy.validate({
      sub: 1,
      email: 'user@example.com',
      nickname: 'user',
      role: Role.SUPER_ADMIN,
    });

    expect(user.role).toBe(Role.USER);
    expect(user).not.toHaveProperty('refreshToken');
    expect(findAuthAccessUserByIdSystem).toHaveBeenCalledWith(1);
  });

  it('rejects inactive users even when the access token is otherwise valid', async () => {
    const usersService = {
      findAuthAccessUserByIdSystem: jest.fn().mockResolvedValue({
        id: 2,
        email: 'inactive@example.com',
        nickname: 'inactive',
        role: Role.ADMIN,
        isActive: false,
      }),
    } as unknown as UsersService;
    const strategy = new JwtStrategy(usersService, configService);

    await expect(
      strategy.validate({
        sub: 2,
        email: 'inactive@example.com',
        nickname: 'inactive',
        role: Role.ADMIN,
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects missing users even when the access token is otherwise valid', async () => {
    const usersService = {
      findAuthAccessUserByIdSystem: jest.fn().mockResolvedValue(null),
    } as unknown as UsersService;
    const strategy = new JwtStrategy(usersService, configService);

    await expect(
      strategy.validate({
        sub: 3,
        email: 'missing@example.com',
        nickname: 'missing',
        role: Role.ADMIN,
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
