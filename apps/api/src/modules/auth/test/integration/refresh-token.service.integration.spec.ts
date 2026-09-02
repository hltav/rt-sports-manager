/* eslint-disable @typescript-eslint/no-unused-vars */
import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from './../../../../modules/users/users.service';
import { JwtPayload } from '../../dto/jwt-payload.dto';
import { RefreshTokenService } from '../../services/refreshToken.service';
import { describe, beforeAll, it, expect, afterEach } from '@jest/globals';
import { jest } from '@jest/globals';
import { Role } from 'src/generated/prisma/client';
import { CryptoService } from '../../../../libs/crypto/services/crypto.service';

describe('RefreshTokenService - Unit', () => {
  let service: RefreshTokenService;
  let jwtService: JwtService;
  let usersService: UsersService;

  // Mock functions
  const mockJwtVerify = jest.fn();
  const mockJwtSign =
    jest.fn<
      (payload: JwtPayload, options?: { expiresIn?: string }) => string
    >();
  const mockFindAuthRefreshUserByIdSystem = jest.fn() as jest.MockedFunction<
    UsersService['findAuthRefreshUserByIdSystem']
  >;
  const mockUpdateRefreshToken = jest.fn() as jest.MockedFunction<
    UsersService['updateRefreshToken']
  >;
  const mockComparePassword = jest.fn() as jest.MockedFunction<
    CryptoService['comparePassword']
  >;
  const mockHashPassword = jest.fn() as jest.MockedFunction<
    CryptoService['hashPassword']
  >;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokenService,
        {
          provide: JwtService,
          useValue: {
            verify: mockJwtVerify,
            sign: mockJwtSign,
          },
        },
        {
          provide: UsersService,
          useValue: {
            findAuthRefreshUserByIdSystem: mockFindAuthRefreshUserByIdSystem,
            updateRefreshToken: mockUpdateRefreshToken,
          },
        },
        {
          provide: CryptoService,
          useValue: {
            comparePassword: mockComparePassword,
            hashPassword: mockHashPassword,
          },
        },
      ],
    }).compile();

    service = module.get<RefreshTokenService>(RefreshTokenService);
    jwtService = module.get<JwtService>(JwtService);
    usersService = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return new tokens for valid refresh token', async () => {
    const mockPayload: JwtPayload = {
      sub: 1,
      email: 'test@example.com',
      nickname: 'testuser',
      role: 'USER',
    };

    mockJwtVerify.mockReturnValue(mockPayload);
    mockJwtSign.mockImplementation(
      (payload, options) =>
        `${options?.expiresIn}-${payload.role}-${payload.sub}`,
    );
    mockComparePassword.mockResolvedValue(true);
    mockHashPassword.mockResolvedValue('hashed-new-refresh');
    mockFindAuthRefreshUserByIdSystem.mockResolvedValue({
      id: 1,
      email: 'test@example.com',
      nickname: 'testuser',
      role: Role.ADMIN,
      isActive: true,
      refreshToken: 'hashed-current-refresh',
    });

    const tokens = await service.execute('valid-refresh-token');

    expect(tokens.accessToken).toBe('15m-ADMIN-1');
    expect(tokens.refreshToken).toBe('7d-ADMIN-1');
    expect(mockJwtVerify).toHaveBeenCalledWith('valid-refresh-token');
    expect(mockFindAuthRefreshUserByIdSystem).toHaveBeenCalledWith(1);
    expect(mockComparePassword).toHaveBeenCalledWith(
      'valid-refresh-token',
      'hashed-current-refresh',
    );
    expect(mockUpdateRefreshToken).toHaveBeenCalledWith(
      1,
      'hashed-new-refresh',
    );
  });

  it('should throw UnauthorizedException for invalid token', async () => {
    mockJwtVerify.mockImplementation(() => {
      throw new Error('invalid');
    });

    await expect(service.execute('invalid-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw UnauthorizedException if user not found', async () => {
    const mockPayload: JwtPayload = {
      sub: 2,
      email: 'notfound@example.com',
      nickname: 'notfound',
      role: 'USER',
    };

    mockJwtVerify.mockReturnValue(mockPayload);
    mockFindAuthRefreshUserByIdSystem.mockResolvedValue(null);

    await expect(service.execute('valid-token-user-not-found')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw UnauthorizedException if user is inactive', async () => {
    const mockPayload: JwtPayload = {
      sub: 3,
      email: 'inactive@example.com',
      nickname: 'inactive',
      role: 'ADMIN',
    };

    mockJwtVerify.mockReturnValue(mockPayload);
    mockFindAuthRefreshUserByIdSystem.mockResolvedValue({
      id: 3,
      email: 'inactive@example.com',
      nickname: 'inactive',
      role: Role.USER,
      isActive: false,
      refreshToken: 'hashed-current-refresh',
    });

    await expect(service.execute('valid-token-inactive-user')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw UnauthorizedException if stored refresh token is null', async () => {
    const mockPayload: JwtPayload = {
      sub: 5,
      email: 'no-refresh@example.com',
      nickname: 'no-refresh',
      role: 'USER',
    };

    mockJwtVerify.mockReturnValue(mockPayload);
    mockFindAuthRefreshUserByIdSystem.mockResolvedValue({
      id: 5,
      email: 'no-refresh@example.com',
      nickname: 'no-refresh',
      role: Role.USER,
      isActive: true,
      refreshToken: null,
    });

    await expect(service.execute('refresh-without-db-match')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw UnauthorizedException for an old refresh token', async () => {
    const mockPayload: JwtPayload = {
      sub: 4,
      email: 'old@example.com',
      nickname: 'old',
      role: 'SUPER_ADMIN',
    };

    mockJwtVerify.mockReturnValue(mockPayload);
    mockFindAuthRefreshUserByIdSystem.mockResolvedValue({
      id: 4,
      email: 'old@example.com',
      nickname: 'old',
      role: Role.USER,
      isActive: true,
      refreshToken: 'hashed-current-refresh',
    });
    mockComparePassword.mockResolvedValue(false);

    await expect(service.execute('old-refresh-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
