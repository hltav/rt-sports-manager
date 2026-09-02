import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { SignInVerifyService } from '../../services/signInVerify.service';
import { CryptoService } from './../../../../libs/crypto/services/crypto.service';
import { UsersService } from './../../../../modules/users/users.service';
import { Role } from 'src/generated/prisma/client';
import { EncryptionService } from '../../../../libs/EncryptedData/services/encryptedData.service';

describe('SignInVerifyService - Integration', () => {
  let service: SignInVerifyService;
  let cryptoService: CryptoService;
  let findAuthAccessUserByIdSystemMock: jest.Mock;
  let findUserByIdMock: jest.Mock;

  beforeAll(async () => {
    findAuthAccessUserByIdSystemMock = jest.fn();
    findUserByIdMock = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignInVerifyService,
        {
          provide: UsersService,
          useValue: {
            findAuthAccessUserByIdSystem: findAuthAccessUserByIdSystemMock,
            findUserById: findUserByIdMock,
          },
        },
        {
          provide: CryptoService,
          useValue: {
            verifyJwt: jest.fn(),
          },
        },
        {
          provide: EncryptionService,
          useValue: {
            decrypt: jest.fn((value: string) => value),
          },
        },
      ],
    }).compile();

    service = module.get(SignInVerifyService);
    cryptoService = module.get(CryptoService);
  });

  it('should return user data when token is valid', async () => {
    const mockPayload = {
      sub: 1,
      email: 'test@example.com',
      nickname: 'test',
      role: Role.SUPER_ADMIN,
    };
    const mockCurrentAuthUser = {
      id: 1,
      email: 'test@example.com',
      nickname: 'test',
      role: Role.USER,
      isActive: true,
    };
    const mockUser = {
      id: 1,
      firstname: 'Test',
      lastname: 'User',
      nickname: 'test',
      email: 'test@example.com',
      role: Role.USER,
      clientData: null,
    };

    jest.spyOn(cryptoService, 'verifyJwt').mockReturnValue(mockPayload);
    findAuthAccessUserByIdSystemMock.mockResolvedValue(mockCurrentAuthUser);
    findUserByIdMock.mockResolvedValue(mockUser);

    const user = await service.execute('valid-token');

    expect(user).toMatchObject({
      id: mockUser.id,
      firstname: mockUser.firstname,
      lastname: mockUser.lastname,
      email: mockUser.email,
      nickname: mockUser.nickname,
      role: mockUser.role,
      clientData: null,
    });
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(cryptoService.verifyJwt).toHaveBeenCalledWith('valid-token');
    expect(findAuthAccessUserByIdSystemMock).toHaveBeenCalledWith(1);
    expect(findUserByIdMock).toHaveBeenCalledWith(1, {
      id: 1,
      role: Role.SUPER_ADMIN,
    });
  });

  it('should throw UnauthorizedException if token is missing', async () => {
    await expect(service.execute('')).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException if token is invalid', async () => {
    jest.spyOn(cryptoService, 'verifyJwt').mockImplementation(() => {
      throw new Error('jwt malformed');
    });

    await expect(service.execute('invalid-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw UnauthorizedException if user not found', async () => {
    jest.spyOn(cryptoService, 'verifyJwt').mockReturnValue({
      sub: 99,
      role: Role.USER,
    });
    findAuthAccessUserByIdSystemMock.mockResolvedValue(null);

    await expect(service.execute('valid-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
