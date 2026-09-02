/* eslint-disable @typescript-eslint/no-unused-vars */
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { SignOutService } from '../../services/signOut.service';
import { UsersService } from './../../../../modules/users/users.service';
import { Role } from 'src/generated/prisma/client';

describe('SignOutService - Unit', () => {
  let service: SignOutService;
  let usersService: UsersService;

  const mockUsersService = {
    findUserById: jest.fn(),
    updateRefreshToken: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignOutService,
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    service = module.get<SignOutService>(SignOutService);
    usersService = module.get<UsersService>(UsersService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should sign out successfully', async () => {
    const mockUser = { id: 1, refreshToken: 'some-token' };
    mockUsersService.findUserById.mockResolvedValue(mockUser);
    mockUsersService.updateRefreshToken.mockResolvedValue(undefined);

    await service.execute(mockUser.id, { id: mockUser.id, role: Role.USER });

    expect(mockUsersService.findUserById).toHaveBeenCalledWith(mockUser.id, {
      id: mockUser.id,
      role: Role.USER,
    });
    expect(mockUsersService.updateRefreshToken).toHaveBeenCalledWith(
      mockUser.id,
      null,
    );
  });

  it('should throw NotFoundException if user does not exist', async () => {
    mockUsersService.findUserById.mockResolvedValue(null);

    await expect(
      service.execute(99999, { id: 1, role: Role.USER }),
    ).rejects.toThrow(NotFoundException);
    expect(mockUsersService.findUserById).toHaveBeenCalledWith(99999, {
      id: 1,
      role: Role.USER,
    });
  });
});
